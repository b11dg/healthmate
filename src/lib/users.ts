import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/email";

export class UserAlreadyExistsError extends Error {}
export class GoogleAccountLinkRequiredError extends Error {}

export async function findUserByEmail(email: string) {
    const normalized = normalizeEmail(email);
    const exact = await prisma.user.findUnique({
        where: { email: normalized },
    });
    if (exact) return exact;

    return prisma.user.findFirst({
        where: { email: { equals: normalized, mode: "insensitive" } },
    });
}

export async function createUser(email: string, password: string) {
    const normalized = normalizeEmail(email);
    const existing = await findUserByEmail(normalized);
    if (existing) {
        throw new UserAlreadyExistsError("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    return prisma.user.create({ data: { email: normalized, hashedPassword } });
}

type ExistingUser = NonNullable<Awaited<ReturnType<typeof findUserByEmail>>>;

async function resolveExistingGoogleUser(
    existing: ExistingUser,
    googleSub: string,
) {
    if (existing.googleSub === googleSub) {
        return existing;
    }
    if (existing.googleSub) {
        throw new GoogleAccountLinkRequiredError(
            "Existing account is already linked to another Google account",
        );
    }
    if (existing.hashedPassword === null) {
        try {
            return await prisma.user.update({
                where: { id: existing.id },
                data: { googleSub },
            });
        } catch (error) {
            const subOwner = await prisma.user.findUnique({
                where: { googleSub },
            });
            if (subOwner && subOwner.id !== existing.id) {
                throw new GoogleAccountLinkRequiredError(
                    "Google account is already linked to another user",
                );
            }
            throw error;
        }
    }
    throw new GoogleAccountLinkRequiredError(
        "Existing password account requires explicit linking",
    );
}

export async function findOrCreateGoogleUser(email: string, googleSub: string) {
    const normalized = normalizeEmail(email);
    const normalizedSub = googleSub.trim();
    if (!normalizedSub) {
        throw new Error("Google sub is required");
    }

    const existing = await findUserByEmail(normalized);
    if (existing) {
        return resolveExistingGoogleUser(existing, normalizedSub);
    }

    try {
        return await prisma.user.create({
            data: {
                email: normalized,
                hashedPassword: null,
                googleSub: normalizedSub,
            },
        });
    } catch (error) {
        const raced = await findUserByEmail(normalized);
        if (raced) {
            return resolveExistingGoogleUser(raced, normalizedSub);
        }
        const subOwner = await prisma.user.findUnique({
            where: { googleSub: normalizedSub },
        });
        if (subOwner) {
            throw new GoogleAccountLinkRequiredError(
                "Google account is already linked to another user",
            );
        }
        throw error;
    }
}
