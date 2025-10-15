import React, { useEffect, useState } from "react";
import { testSupabaseConnection } from "../App";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Wifi, WifiOff, RefreshCw } from "lucide-react";

export function ConnectionStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    // Check initial connection
    checkConnection();

    // Listen for online/offline events
    function handleOnline() {
      setIsOnline(true);
      checkConnection();
    }

    function handleOffline() {
      setIsOnline(false);
      setSupabaseConnected(false);
      setShowAlert(true);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Periodic connection check
    const interval = setInterval(checkConnection, 30000); // Check every 30 seconds

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  async function checkConnection() {
    if (!navigator.onLine) {
      setIsOnline(false);
      setSupabaseConnected(false);
      setShowAlert(true);
      return;
    }

    setChecking(true);
    try {
      const result = await testSupabaseConnection();
      setSupabaseConnected(result.success);
      
      if (!result.success) {
        setShowAlert(true);
      } else {
        setShowAlert(false);
      }
    } catch (error) {
      setSupabaseConnected(false);
      setShowAlert(true);
    } finally {
      setChecking(false);
    }
  }

  async function handleRetry() {
    await checkConnection();
  }

  if (!showAlert) {
    return null;
  }

  if (!isOnline) {
    return (
      <div className="p-4">
        <Alert className="border-red-200 bg-red-50">
          <WifiOff className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-3">
              <div>
                <strong>No Internet Connection</strong>
              </div>
              <div className="text-sm text-red-700">
                You're currently offline. Please check your internet connection and try again.
              </div>
              <Button 
                size="sm" 
                variant="outline"
                onClick={handleRetry}
                disabled={checking}
                className="border-red-300 text-red-700 hover:bg-red-100"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${checking ? 'animate-spin' : ''}`} />
                {checking ? 'Checking...' : 'Retry'}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (supabaseConnected === false) {
    return (
      <div className="p-4">
        <Alert className="border-orange-200 bg-orange-50">
          <Wifi className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-3">
              <div>
                <strong>Database Connection Issue</strong>
              </div>
              <div className="text-sm text-orange-700">
                Cannot connect to the database. This might be due to:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Temporary network issues</li>
                  <li>Database server maintenance</li>
                  <li>Firewall or proxy settings</li>
                </ul>
              </div>
              <Button 
                size="sm" 
                variant="outline"
                onClick={handleRetry}
                disabled={checking}
                className="border-orange-300 text-orange-700 hover:bg-orange-100"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${checking ? 'animate-spin' : ''}`} />
                {checking ? 'Checking...' : 'Retry Connection'}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return null;
}