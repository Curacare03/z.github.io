import React from "react";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { RefreshCw } from "lucide-react";

interface LoadingTimeoutProps {
  onRetry: () => void;
  isRetrying: boolean;
}

export function LoadingTimeout({ onRetry, isRetrying }: LoadingTimeoutProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-4">
        <Alert className="border-orange-200 bg-orange-50">
          <AlertDescription>
            <div className="space-y-3">
              <div>
                <strong>Loading Taking Too Long</strong>
              </div>
              <div className="text-sm text-orange-700">
                The application is taking longer than expected to load. This might be due to:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Slow database connection</li>
                  <li>Network connectivity issues</li>
                  <li>Database setup problems</li>
                </ul>
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={onRetry}
                  disabled={isRetrying}
                  className="border-orange-300 text-orange-700 hover:bg-orange-100"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`} />
                  {isRetrying ? 'Retrying...' : 'Retry Loading'}
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => window.location.reload()}
                  className="border-orange-300 text-orange-700 hover:bg-orange-100"
                >
                  Refresh Page
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}