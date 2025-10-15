import React, { useState } from "react";
import { supabase } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Spinner } from "./Spinner";
import { toast } from "sonner@2.0.3";
import type { User, Profile, Stage } from "../App";

interface AuthScreenProps {
  user: User | null;
  setStage: (stage: Stage) => void;
  setProfile: (profile: Profile) => void;
}

export function AuthScreen({ setStage, setProfile }: AuthScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    
    try {
      // Add timeout for auth operations
      const signInPromise = supabase.auth.signInWithPassword({ email, password });
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Sign-in timeout')), 10000)
      );
      
      const { data, error } = await Promise.race([signInPromise, timeoutPromise]) as any;
      
      if (error) {
        toast.error(error.message || "Sign-in failed");
        return;
      }
    } catch (err: any) {
      console.error("Sign-in error:", err);
      toast.error(err.message || "Sign-in failed - please try again");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    
    if (!signupEmail || !signupPassword) {
      toast.error("Please enter email and password");
      return;
    }
    
    setBusy(true);
    
    try {
      // Add timeout for signup
      const signUpPromise = supabase.auth.signUp({
        email: signupEmail,
        password: signupPassword,
      });
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Sign-up timeout')), 15000)
      );
      
      const { data, error } = await Promise.race([signUpPromise, timeoutPromise]) as any;
      
      if (error) {
        toast.error(error.message || "Sign up failed");
        return;
      }

      if (data.user) {
        console.log("User created:", data.user);
        console.log("Email confirmation required:", data.user.email_confirmed_at === null);
        
        // Check if email confirmation is required
        if (data.user.email_confirmed_at) {
          toast.success("Account created and verified! Welcome to Smart PillBox.");
          // User is already verified, will proceed through normal auth flow
        } else {
          toast.success("Account created! Please check your email (including spam folder) for the verification link.");
          
          // Add debug link for troubleshooting
          setTimeout(() => {
            toast.info(
              "Not receiving emails? Add ?debug=true to the URL for troubleshooting help.",
              { duration: 8000 }
            );
          }, 3000);
          
          setStage("verify");
        }
      }
    } catch (err: any) {
      console.error("Sign-up error:", err);
      toast.error(err.message || "Sign-up failed - please try again");
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!email) {
      toast.error("Enter email to reset password");
      return;
    }
    
    setBusy(true);
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/?reset=true",
      });
      
      if (error) {
        console.error("Password reset error:", error);
        toast.error("Reset request failed: " + (error.message || "Unknown error"));
        return;
      }
      
      toast.success("Password reset email sent! Check your inbox and spam folder. Click the link in the email to reset your password.");
      
      // Add debug link for troubleshooting
      setTimeout(() => {
        toast.info(
          "Not receiving emails? Add ?debug=true to the URL for troubleshooting help.",
          { duration: 8000 }
        );
      }, 3000);
    } catch (err: any) {
      console.error("Password reset error:", err);
      toast.error("Failed to send reset email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50 to-white p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Smart PillBox — Login</CardTitle>
          <CardDescription>
            Sign in to manage your medication schedule
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
              <TabsTrigger value="reset">Reset Password</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="space-y-4">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? <Spinner sm /> : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="space-y-4">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="Your email address"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Choose a strong password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> After creating your account, you'll be asked to provide details about the pill box user and your preferences. This helps us personalize the medication management experience.
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? <Spinner sm /> : "Create account"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="reset" className="space-y-4">
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="Enter your account email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? <Spinner sm /> : "Send reset email"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-sm text-muted-foreground space-y-2">
            <p>
              <strong>New users:</strong> After sign up, you'll receive a verification email. 
              Please confirm your email before proceeding to set up your pill box.
            </p>
            <p>
              <strong>Existing users:</strong> Simply sign in to access your medication schedules.
            </p>
            <details>
              <summary className="cursor-pointer text-primary">
                Email not arriving? Click for troubleshooting tips
              </summary>
              <div className="mt-2 space-y-1">
                <p>• Check your spam/junk folder</p>
                <p>• Wait up to 10 minutes for delivery</p>
                <p>• Try a different email provider (Gmail, Outlook)</p>
                <p>• Ensure your Supabase project has email auth properly configured</p>
              </div>
            </details>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}