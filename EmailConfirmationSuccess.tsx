import React from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { CheckCircle } from "lucide-react";

interface EmailConfirmationSuccessProps {
  type: "signup" | "recovery";
  onContinue: () => void;
}

export function EmailConfirmationSuccess({ type, onContinue }: EmailConfirmationSuccessProps) {
  const [isLoading, setIsLoading] = React.useState(false);

  const handleContinue = async () => {
    setIsLoading(true);
    // Add a small delay to show the loading state
    await new Promise(resolve => setTimeout(resolve, 500));
    onContinue();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white dark:from-green-950/20 dark:to-background p-6">
      <Card className="w-full max-w-xl shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-500" />
          </div>
          <CardTitle className="text-xl">
            {type === "signup" ? "Email Verified Successfully!" : "Password Reset Complete!"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          {type === "signup" ? (
            <div className="space-y-3">
              <p className="text-muted-foreground">
                Your email has been confirmed successfully! Welcome to Smart PillBox.
              </p>
              <p className="text-sm text-muted-foreground">
                You can now continue to set up your profile and start managing your medication schedule.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-muted-foreground">
                Your password has been reset successfully!
              </p>
              <p className="text-sm text-muted-foreground">
                You are now signed in with your new password and can continue using Smart PillBox.
              </p>
            </div>
          )}
          
          <div className="pt-4">
            <Button 
              onClick={handleContinue} 
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Loading..." : "Continue to Smart PillBox"}
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground mt-4">
            You can safely close this tab after clicking continue.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}