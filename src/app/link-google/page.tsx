import Link from "next/link";
import { Logo } from "@/components/logo";
import { cardClassName } from "@/components/ui/card";
import { buttonClassName } from "@/components/ui/button";
import { verifyGoogleLinkToken } from "@/lib/google-link";
import { LinkGoogleForm } from "./link-google-form";

export default async function LinkGooglePage({
    searchParams,
}: {
    searchParams: Promise<{ token?: string | string[] }>;
}) {
    const params = await searchParams;
    const token = Array.isArray(params.token) ? params.token[0] : params.token;
    const payload = verifyGoogleLinkToken(token);

    return (
        <main
            id="main-content"
            className="flex flex-1 flex-col items-center justify-center gap-8 p-6"
        >
            <Logo iconSize={32} />
            {payload && token ? (
                <LinkGoogleForm token={token} email={payload.email} />
            ) : (
                <div
                    className={`${cardClassName} flex w-full max-w-sm flex-col gap-5`}
                >
                    <div className="flex flex-col gap-1">
                        <h1 className="font-heading text-xl font-bold">
                            Не удалось привязать Google-вход
                        </h1>
                        <p
                            role="alert"
                            className="text-sm text-[var(--color-text-secondary)]"
                        >
                            Ссылка для привязки недействительна или истекла.
                            Попробуйте снова нажать «Продолжить с Google» на
                            странице входа.
                        </p>
                    </div>
                    <Link
                        href="/login"
                        className={buttonClassName(
                            "secondary",
                            "w-full justify-center",
                        )}
                    >
                        Вернуться ко входу
                    </Link>
                </div>
            )}
        </main>
    );
}
