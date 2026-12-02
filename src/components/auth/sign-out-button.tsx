"use client";

import { useState, type ComponentProps } from "react";
import { SignOut } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type SignOutButtonProps = Pick<ComponentProps<typeof Button>, "variant" | "size" | "className"> & {
  redirectTo?: string;
};

export function SignOutButton({ redirectTo = "/login", ...buttonProps }: SignOutButtonProps) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    setError(false);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error(result.error.message);
      window.location.replace(redirectTo);
    } catch {
      setError(true);
      setIsSigningOut(false);
    }
  }

  return (
    <div>
      <Button type="button" disabled={isSigningOut} onClick={handleSignOut} {...buttonProps}>
        <SignOut className="mr-2 size-4" />
        {isSigningOut ? "Signing out…" : "Sign out"}
      </Button>
      {error && <p role="alert" className="mt-1 text-xs text-destructive">Sign out failed. Please try again.</p>}
    </div>
  );
}
