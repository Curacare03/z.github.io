import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { AlertTriangle, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface DebugAuthCallbackProps {
  onClose: () => void;
}

export function DebugAuthCallback({ onClose }: DebugAuthCallbackProps) {
  const urlParams = new URLSearchParams(window.location.search);
  const currentUrl = window.location.href;
  const allParams = Object.fromEntries(urlParams.entries());
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const expectedParams = ['access_token', 'refresh_token', 'type'];
  const missingParams = expectedParams.filter(param => !urlParams.get(param));
  const extraParams = Object.keys(allParams).filter(param => !expectedParams.includes(param));

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <CardTitle>Debug: Email Callback URL</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Current URL:</h3>
            <div className="bg-muted p-3 rounded-md break-all text-sm font-mono">
              {currentUrl}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(currentUrl)}
              className="mt-2"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy URL
            </Button>
          </div>

          <div>
            <h3 className="font-semibold mb-2">URL Parameters:</h3>
            {Object.keys(allParams).length === 0 ? (
              <p className="text-muted-foreground">No URL parameters found</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(allParams).map(([key, value]) => (
                  <div key={key} className="bg-muted p-2 rounded text-sm">
                    <span className="font-mono font-semibold">{key}:</span>{" "}
                    <span className="font-mono break-all">
                      {key.includes('token') ? `${value.slice(0, 20)}...` : value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {missingParams.length > 0 && (
            <div className="border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20 p-3 rounded-md">
              <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2">
                Missing Parameters:
              </h4>
              <ul className="text-sm text-red-600 dark:text-red-300">
                {missingParams.map(param => (
                  <li key={param} className="font-mono">• {param}</li>
                ))}
              </ul>
            </div>
          )}

          {extraParams.length > 0 && (
            <div className="border border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/20 p-3 rounded-md">
              <h4 className="font-semibold text-yellow-700 dark:text-yellow-400 mb-2">
                Extra Parameters:
              </h4>
              <ul className="text-sm text-yellow-600 dark:text-yellow-300">
                {extraParams.map(param => (
                  <li key={param} className="font-mono">• {param}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="border border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20 p-3 rounded-md">
            <h4 className="font-semibold text-blue-700 dark:text-blue-400 mb-2">
              Troubleshooting Tips:
            </h4>
            <ul className="text-sm text-blue-600 dark:text-blue-300 space-y-1">
              <li>• Check your Supabase Site URL configuration</li>
              <li>• Verify Redirect URLs include this domain</li>
              <li>• Make sure email templates use the correct confirmation URL</li>
              <li>• Try clearing browser cache and cookies</li>
            </ul>
          </div>

          <div className="flex gap-2">
            <Button onClick={onClose} className="flex-1">
              Close Debug
            </Button>
            <Button
              variant="outline"
              onClick={() => window.open('/URL_CONFIGURATION.md', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View Setup Guide
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}