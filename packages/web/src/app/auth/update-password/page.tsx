"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const handleUpdate = async () => {
    if (password.length < 8) {
      setStatus("Use a password with at least 8 characters.");
      return;
    }
    if (password !== confirmation) {
      setStatus("The password confirmation does not match.");
      return;
    }

    const client = createSupabaseBrowserClient();
    if (!client) {
      setStatus("Supabase is not configured for this deployment.");
      return;
    }

    setBusy(true);
    setStatus("");
    try {
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      setStatus("Password updated. Returning to the editor…");
      router.replace("/");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "The password update failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-white/[0.08] bg-card/80 p-6 shadow-2xl space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5" />
            <h1 className="text-lg font-semibold">Set a new password</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter the new password for your 3dbaan account.
          </p>
        </div>

        <div className="space-y-3">
          <Input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="New password"
            minLength={8}
          />
          <Input
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder="Confirm new password"
            minLength={8}
          />
        </div>

        <Button className="w-full" onClick={handleUpdate} disabled={busy}>
          Update password
        </Button>

        {status && (
          <p role="status" className="text-xs text-muted-foreground">
            {status}
          </p>
        )}
      </div>
    </main>
  );
}
