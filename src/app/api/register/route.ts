import { NextResponse } from "next/server";
import { createUser, UserAlreadyExistsError } from "@/lib/users";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { apiRegisterSchema, firstIssueMessage } from "@/lib/validation";

export async function POST(request: Request) {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`api-register:${ip}`, 10, 60 * 1000);
    if (!rate.allowed) {
        return NextResponse.json(
            { error: "Too many requests" },
            { status: 429 },
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = apiRegisterSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: firstIssueMessage(parsed.error) },
            { status: 400 },
        );
    }

    try {
        const user = await createUser(parsed.data.email, parsed.data.password);
        return NextResponse.json(
            { id: user.id, email: user.email },
            { status: 201 },
        );
    } catch (error) {
        if (error instanceof UserAlreadyExistsError) {
            return NextResponse.json(
                { error: "User already exists" },
                { status: 409 },
            );
        }
        console.error("POST /api/register failed", error);
        return NextResponse.json(
            { error: "Service temporarily unavailable" },
            { status: 503 },
        );
    }
}
