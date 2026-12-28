import { isDemoModeEnabled } from "@/lib/demo-config";

export function getDemoCredentials(): {
    email: string;
    password: string;
} | null {
    if (!isDemoModeEnabled()) return null;
    const email = process.env.DEMO_EMAIL?.trim();
    const password = process.env.DEMO_PASSWORD;
    if (!email || !password) return null;
    return { email, password };
}
