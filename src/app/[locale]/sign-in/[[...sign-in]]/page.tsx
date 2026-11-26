import { ClerkProvider, SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <ClerkProvider>
      <div className="flex min-h-screen items-center justify-center">
        <SignIn forceRedirectUrl="/dashboard" />
      </div>
    </ClerkProvider>
  );
}
