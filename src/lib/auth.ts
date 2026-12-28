import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import {
    isGoogleAuthEnabled,
    isGoogleProfileAllowed,
} from "@/lib/auth-helpers";
import { normalizeEmail } from "@/lib/email";
import { createGoogleLinkToken } from "@/lib/google-link";
import { checkRateLimit } from "@/lib/rate-limit";
import { findOrCreateGoogleUser, findUserByEmail } from "@/lib/users";

const providers = [
    Credentials({
        credentials: {
            email: { label: "Email", type: "email" },
            password: { label: "Password", type: "password" },
        },
        authorize: async (credentials) => {
            const email = credentials?.email as string | undefined;
            const password = credentials?.password as string | undefined;
            if (!email || !password) return null;

            const normalizedEmail = normalizeEmail(email);
            const rate = checkRateLimit(
                `login:${normalizedEmail}`,
                10,
                15 * 60 * 1000,
            );
            if (!rate.allowed) {
                const error = new CredentialsSignin();
                error.code = "rate_limited";
                throw error;
            }

            const user = await findUserByEmail(normalizedEmail);
            if (!user || !user.hashedPassword) return null;

            const valid = await bcrypt.compare(password, user.hashedPassword);
            if (!valid) return null;

            return { id: user.id, email: user.email };
        },
    }),
    ...(isGoogleAuthEnabled()
        ? [
              Google({
                  clientId: process.env.AUTH_GOOGLE_ID,
                  clientSecret: process.env.AUTH_GOOGLE_SECRET,
              }),
          ]
        : []),
];

export const { handlers, signIn, signOut, auth } = NextAuth({
    session: { strategy: "jwt" },
    pages: { signIn: "/login", error: "/login" },
    providers,
    callbacks: {
        async signIn({ account, profile }) {
            if (account?.provider === "google") {
                const googleProfile = profile as
                    | {
                          email?: string | null;
                          email_verified?: boolean | null;
                          sub?: string | null;
                      }
                    | undefined;
                if (
                    !isGoogleProfileAllowed({
                        email: googleProfile?.email,
                        email_verified: googleProfile?.email_verified,
                    })
                ) {
                    return false;
                }

                const subValue =
                    googleProfile?.sub ?? account.providerAccountId;
                const sub = typeof subValue === "string" ? subValue.trim() : "";
                if (!sub) {
                    return false;
                }
                const normalizedEmail = normalizeEmail(googleProfile!.email!);

                try {
                    const existing = await findUserByEmail(normalizedEmail);
                    if (existing && existing.googleSub !== sub) {
                        if (existing.googleSub) {
                            return false;
                        }
                        if (existing.hashedPassword !== null) {
                            const token = createGoogleLinkToken({
                                email: normalizedEmail,
                                sub,
                            });
                            return `/link-google?token=${encodeURIComponent(token)}`;
                        }
                    }
                } catch (error) {
                    console.error("Google signIn lookup failed", error);
                    return false;
                }
            }
            return true;
        },
        async jwt({ token, user, account, profile }) {
            if (account?.provider === "google") {
                const googleProfile = profile as
                    { email?: string | null; sub?: string | null } | undefined;
                const rawEmail = googleProfile?.email ?? user?.email;
                if (!rawEmail) {
                    throw new Error("Google profile has no email");
                }
                const rawSub = googleProfile?.sub ?? account.providerAccountId;
                const sub = typeof rawSub === "string" ? rawSub.trim() : "";
                if (!sub) {
                    throw new Error("Google profile has no sub");
                }
                const dbUser = await findOrCreateGoogleUser(rawEmail, sub);
                token.id = dbUser.id;
                token.sub = dbUser.id;
                token.email = dbUser.email;
                return token;
            }
            if (user) {
                token.id = user.id;
                if (user.email) token.email = user.email;
            }
            return token;
        },
        session({ session, token }) {
            if (token.id) session.user.id = token.id as string;
            if (token.email) session.user.email = token.email as string;
            return session;
        },
    },
});
