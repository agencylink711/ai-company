import { ClerkProvider, SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <ClerkProvider>
      <div className="flex min-h-screen items-center justify-center">
        <SignUp />
      </div>
    </ClerkProvider>
  );
}
