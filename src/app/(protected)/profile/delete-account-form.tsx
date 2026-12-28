"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ui/form-error";
import { cardClassName } from "@/components/ui/card";
import { deleteAccount } from "./actions";

export function DeleteAccountForm({
    googleOnly,
    isDemo,
}: {
    googleOnly: boolean;
    isDemo: boolean;
}) {
    const [error, formAction, pending] = useActionState(deleteAccount, null);

    if (isDemo) {
        return (
            <section
                aria-labelledby="delete-account-heading"
                className={cardClassName}
            >
                <h2
                    id="delete-account-heading"
                    className="font-heading text-lg font-bold"
                >
                    Удаление аккаунта
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Демо-аккаунт общий для посетителей — его нельзя удалить.
                </p>
            </section>
        );
    }

    return (
        <form
            action={formAction}
            aria-labelledby="delete-account-heading"
            className={`${cardClassName} flex flex-col gap-4`}
        >
            <div>
                <h2
                    id="delete-account-heading"
                    className="font-heading text-lg font-bold"
                >
                    Удаление аккаунта
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Аккаунт, профиль, дневник, анализы, чат и загруженные файлы
                    будут удалены безвозвратно. Google-аккаунт при этом не
                    удаляется.
                </p>
            </div>

            {googleOnly ? (
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="confirmEmail">
                        Введите email аккаунта для подтверждения
                    </Label>
                    <Input
                        id="confirmEmail"
                        name="confirmEmail"
                        type="email"
                        autoComplete="email"
                        required
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                            error ? "delete-account-error" : undefined
                        }
                    />
                </div>
            ) : (
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="deletePassword">
                        Введите текущий пароль для подтверждения
                    </Label>
                    <Input
                        id="deletePassword"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                            error ? "delete-account-error" : undefined
                        }
                    />
                </div>
            )}

            <FormError id="delete-account-error" message={error} />

            <Button
                type="submit"
                variant="secondary"
                disabled={pending}
                className="self-start border-[var(--color-danger-fg)] text-[var(--color-danger-fg)]"
            >
                {pending ? "Удаляем…" : "Удалить аккаунт навсегда"}
            </Button>
        </form>
    );
}
