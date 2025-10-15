import React, { useState } from "react";
import { supabase } from "../App";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import { Spinner } from "./Spinner";
import { toast } from "sonner@2.0.3";
import type { User } from "../App";

interface VerifyScreenProps {
  user: User | null;
  bootLoad: (user: User) => Promise<void>;
}

export function VerifyScreen({ user, bootLoad }: VerifyScreenProps) {
  const [resent, setResent] = useState(false);
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);

  async function resendVerification() {
    if (!user?.email) {
      toast.error("No user email");
      return;
    }
    
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
      });
      
      if (error) {
        toast.error("Failed to resend email: " + error.message);
      } else {
        toast.success("Verification email resent! Check your inbox and spam folder.");
        setResent(true);
      }
    } catch (err) {
      toast.error("Failed to resend email. Please try again.");
    } finally {
      setResending(false);
    }
  }

  async function checkVerified() {
    setChecking(true);
    try {
      // Force refresh the session to get latest user data
      const { data: { session }, error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error("Session refresh error:", error);
        // Fallback to getting current session
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (currentSession?.user?.email_confirmed_at) {
          toast.success("Email verified successfully!");
          await bootLoad(currentSession.user);
          return;
        } else {
          toast.info("Email not yet verified. Please check your email and click the verification link.");
          return;
        }
      }
      
      if (session?.user) {
        // Check if email is confirmed
        if (session.user.email_confirmed_at) {
          toast.success("Email verified successfully!");
          await bootLoad(session.user);
        } else {
          toast.info("Email not yet verified. Please check your email and click the verification link.");
        }
      } else {
        toast.error("No active session found");
      }
    } catch (err) {
      console.error("Error checking verification:", err);
      toast.error("Error checking verification - please try again");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Verify your email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            A verification email was sent to <strong>{user?.email}</strong>.
            Open that email and click the verification link. After verifying,
            click <em>Check verification</em>.
          </p>
          
          <Alert>
            <AlertDescription>
              <strong>Email not arriving?</strong>
              <br />
              • Check your spam/junk folder
              <br />
              • Wait a few minutes and try resending
              <br />
              • Make sure the email address is correct
              <br />
              • Contact support if the issue persists
            </AlertDescription>
          </Alert>

          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <Button onClick={checkVerified} disabled={checking} className="flex-1">
                {checking ? <Spinner sm /> : "Check verification"}
              </Button>
              <Button 
                variant="outline" 
                onClick={resendVerification}
                disabled={resending}
                className="flex-1"
              >
                {resending ? <Spinner sm /> : resent ? "Email sent" : "Resend email"}
              </Button>
            </div>
            <Button
              variant="destructive"
              onClick={() => supabase.auth.signOut()}
              className="w-full"
            >
              Cancel / Sign out
            </Button>
          </div>

          <div className="text-sm text-muted-foreground mt-4">
            <details>
              <summary className="cursor-pointer">Email delivery troubleshooting</summary>
              <div className="mt-2 space-y-2">
                <p>If emails are not being delivered, this could be due to:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Supabase email settings not configured properly</li>
                  <li>Custom SMTP not set up (using Supabase's default)</li>
                  <li>Email provider blocking the emails</li>
                  <li>Rate limiting on email sending</li>
                </ul>
                <p className="mt-2">
                  <strong>For development:</strong> Check your Supabase project's 
                  Authentication → Settings → Email Auth settings.
                </p>
              </div>
            </details>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}