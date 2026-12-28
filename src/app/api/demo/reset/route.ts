import { NextResponse } from "next/server";
import { isDemoModeEnabled } from "@/lib/demo-config";
import { resetDemoUser } from "../../../../../scripts/demo-data";

function isAuthorized(request: Request): boolean {
    const secret = process.env.CRON_SECRET;
    if (!secret) return false;
    return request.headers.get("authorization") === `Bearer ${secret}`;
}

async function handle(request: Request) {
    if (!process.env.CRON_SECRET) {
        return NextResponse.json(
            { error: "CRON_SECRET is not configured" },
            { status: 503 },
        );
    }
    if (!isAuthorized(request)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isDemoModeEnabled()) {
        return NextResponse.json(
            { error: "Demo mode is disabled" },
            { status: 503 },
        );
    }

    try {
        const result = await resetDemoUser();
        return NextResponse.json({ status: "ok", ...result });
    } catch (error) {
        console.error("POST /api/demo/reset failed", error);
        return NextResponse.json(
            { error: "Demo reset failed" },
            { status: 500 },
        );
    }
}

export async function GET(request: Request) {
    return handle(request);
}

export async function POST(request: Request) {
    return handle(request);
}
