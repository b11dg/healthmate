"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { demoLoginAction } from "@/app/demo/actions";

export function DemoLoginButton({
    className,
    label = "Открыть демо",
}: {
    className?: string;
    label?: string;
}) {
    const [error, formAction, pending] = useActionState(demoLoginAction, null);

    return (
        <form action={formAction} className="flex flex-col gap-2">
            <Button type="submit" disabled={pending} className={className}>
                {pending ? "Открываем демо…" : label}
            </Button>
            <FormError message={error} />
        </form>
    );
}
