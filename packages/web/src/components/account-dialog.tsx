"use client";

import { useState } from "react";
import { Cloud, LogIn, LogOut, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSupabaseAccount } from "@/hooks/use-supabase-account";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup";

export function AccountDialog() {
  const { configured, loading, user } = useSupabaseAccount();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const reportError = (error: unknown) => {
    setStatus(error instanceof Error ? error.message : "The account operation failed.");
  };

  const handleAuthenticate = async () => {
    const client = createSupabaseBrowserClient();
    if (!client) {
      setStatus("Supabase is not configured for this deployment.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || password.length < 8) {
      setStatus("Enter a valid email and a password with at least 8 characters.");
      return;
    }

    setBusy(true);
    setStatus("");
    try {
      if (mode === "signin") {
        const { error } = await client.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) throw error;
        setPassword("");
        setOpen(false);
      } else {
        const { data, error } = await client.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        setPassword("");
        if (data.session) {
          setOpen(false);
        } else {
          setStatus("Check your email to confirm the new account.");
        }
      }
    } catch (error) {
      reportError(error);
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    const client = createSupabaseBrowserClient();
    const normalizedEmail = email.trim().toLowerCase();
    if (!client) {
      setStatus("Supabase is not configured for this deployment.");
      return;
    }
    if (!normalizedEmail) {
      setStatus("Enter the account email first.");
      return;
    }

    setBusy(true);
    setStatus("");
    try {
      const { error } = await client.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,
      });
      if (error) throw error;
      setStatus("Password recovery instructions were sent if the account exists.");
    } catch (error) {
      reportError(error);
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    const client = createSupabaseBrowserClient();
    if (!client) return;

    setBusy(true);
    setStatus("");
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      setOpen(false);
    } catch (error) {
      reportError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setStatus("");
              setOpen(true);
            }}
            className="rounded-full bg-card/70 backdrop-blur-xl border border-white/[0.06] shadow-[0_8px_32px_oklch(0_0_0/0.4)] h-10 w-10"
            aria-label="Account"
          >
            {user ? <Cloud className="h-4 w-4 text-primary" /> : <UserRound className="h-4 w-4" />}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {user?.email ?? (configured ? "Account" : "Cloud setup")}
        </TooltipContent>
      </Tooltip>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md bg-card/90 backdrop-blur-xl border-white/[0.08]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserRound className="h-4 w-4" />
              3dbaan account
            </DialogTitle>
          </DialogHeader>

          {!configured ? (
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Cloud accounts are disabled until this deployment has Supabase credentials.</p>
              <div className="rounded-md border border-white/[0.06] bg-background/40 p-3 font-mono text-xs">
                <div>NEXT_PUBLIC_SUPABASE_URL</div>
                <div>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</div>
              </div>
              <p>The local editor and browser projects remain available without cloud setup.</p>
            </div>
          ) : loading ? (
            <p className="text-sm text-muted-foreground">Checking account session…</p>
          ) : user ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-white/[0.06] bg-background/40 p-3">
                <p className="text-xs text-muted-foreground">Signed in as</p>
                <p className="truncate text-sm font-medium">{user.email}</p>
              </div>
              <Button variant="outline" onClick={handleSignOut} disabled={busy} className="w-full">
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={mode === "signin" ? "default" : "outline"}
                  onClick={() => {
                    setMode("signin");
                    setStatus("");
                  }}
                >
                  Sign in
                </Button>
                <Button
                  type="button"
                  variant={mode === "signup" ? "default" : "outline"}
                  onClick={() => {
                    setMode("signup");
                    setStatus("");
                  }}
                >
                  Create account
                </Button>
              </div>

              <div className="space-y-2">
                <Input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="email@example.com"
                  aria-label="Email"
                />
                <Input
                  type="password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Password"
                  minLength={8}
                  aria-label="Password"
                />
              </div>

              <Button onClick={handleAuthenticate} disabled={busy} className="w-full">
                <LogIn className="h-4 w-4" />
                {mode === "signin" ? "Sign in" : "Create account"}
              </Button>

              {mode === "signin" && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleResetPassword}
                  disabled={busy}
                  className="w-full text-xs"
                >
                  Send password recovery email
                </Button>
              )}
            </div>
          )}

          {status && (
            <p role="status" className="text-xs text-muted-foreground">
              {status}
            </p>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
