import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isGoogleAuthEnabled, mapOAuthError } from "@/lib/auth-helpers";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{
        error?: string | string[];
        code?: string | string[];
    }>;
}) {
    const session = await auth();
    if (session) redirect("/dashboard");

    const params = await searchParams;
    const errorParam = Array.isArray(params.error)
        ? params.error[0]
        : params.error;
    const codeParam = Array.isArray(params.code) ? params.code[0] : params.code;
    const oauthError =
        codeParam === "rate_limited"
            ? "Слишком много попыток входа — попробуйте позже."
            : mapOAuthError(errorParam);

    return (
        <main
            id="main-content"
            className="flex flex-1 flex-col items-center justify-center gap-8 p-6"
        >
            <Logo iconSize={32} />
            <LoginForm
                googleEnabled={isGoogleAuthEnabled()}
                oauthError={oauthError}
            />
        </main>
    );
}
