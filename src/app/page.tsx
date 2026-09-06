import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8">
      <main className="flex w-full max-w-2xl flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">
          ACR — AI Company Runner
        </h1>
        <p className="text-lg text-muted-foreground">
          Hire a complete team of AI employees for your one-person company:
          board, managers, and department staff — on your first day.
        </p>
        <div className="flex gap-4">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button size="lg">Get started</Button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Button size="lg" asChild>
              <Link href="/dashboard">Open dashboard</Link>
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
