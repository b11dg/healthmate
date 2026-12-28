"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { googleSignInAction } from "@/lib/auth-actions";

export function GoogleSignInButton() {
    const [error, formAction, pending] = useActionState(
        googleSignInAction,
        null,
    );

    return (
        <form action={formAction} className="flex w-full flex-col gap-2">
            <Button
                type="submit"
                variant="secondary"
                className="w-full"
                disabled={pending}
            >
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="shrink-0"
                >
                    <path
                        fill="#4285F4"
                        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z"
                    />
                    <path
                        fill="#34A853"
                        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"
                    />
                    <path
                        fill="#FBBC05"
                        d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z"
                    />
                    <path
                        fill="#EA4335"
                        d="M12 4.7c1.8 0 3.4.6 4.6 1.8l3.4-3.4A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.3 6.6l4 3.1C6.2 6.8 8.9 4.7 12 4.7Z"
                    />
                </svg>
                {pending ? "Переходим к Google…" : "Продолжить с Google"}
            </Button>
            <FormError message={error} />
        </form>
    );
}
