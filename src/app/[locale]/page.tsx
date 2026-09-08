import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function Home() {
  const t = useTranslations("landing");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8">
      <main className="flex w-full max-w-2xl flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">
          ACR — AI Company Runner
        </h1>
        <p className="text-lg text-muted-foreground">{t("tagline")}</p>
        <div className="flex gap-4">
          <Show when="signed-out">
            <SignInButton mode="modal" forceRedirectUrl="/dashboard">
              <Button size="lg">{t("getStarted")}</Button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Button size="lg" asChild>
              <Link href="/dashboard">{t("openDashboard")}</Link>
            </Button>
          </Show>
        </div>
      </main>
      <div className="fixed top-4 right-4">
        <UserButton />
      </div>
    </div>
  );
}
