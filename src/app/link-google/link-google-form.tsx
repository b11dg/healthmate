"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ui/form-error";
import { cardClassName } from "@/components/ui/card";
import { linkGoogleAction } from "./actions";

export function LinkGoogleForm({
    token,
    email,
}: {
    token: string;
    email: string;
}) {
    const [error, formAction, pending] = useActionState(linkGoogleAction, null);

    return (
        <div className={`${cardClassName} flex w-full max-w-sm flex-col gap-5`}>
            <div className="flex flex-col gap-1">
                <h1 className="font-heading text-xl font-bold">
                    Привязка Google-входа
                </h1>
                <p className="text-sm text-[var(--color-text-secondary)]">
                    Подтвердите пароль, чтобы привязать Google-вход к
                    существующему аккаунту.
                </p>
            </div>

            <p className="text-sm text-[var(--color-text)]">
                Аккаунт: <span className="font-medium break-all">{email}</span>
            </p>

            <form action={formAction} className="flex flex-col gap-5">
                <input type="hidden" name="token" value={token} />

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="link-google-password">Пароль</Label>
                    <Input
                        id="link-google-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                            error ? "link-google-error" : undefined
                        }
                    />
                </div>

                <FormError id="link-google-error" message={error} />

                <Button type="submit" disabled={pending}>
                    {pending ? "Привязываем…" : "Привязать Google-вход"}
                </Button>
            </form>

            <p className="text-sm text-[var(--color-text-secondary)]">
                <Link
                    href="/login"
                    className="text-[var(--color-accent-strong)] hover:underline"
                >
                    Вернуться ко входу
                </Link>
            </p>
        </div>
    );
}
