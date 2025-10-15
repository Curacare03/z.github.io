import React from "react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { ExternalLink, AlertTriangle } from "lucide-react";

const SUPABASE_URL = "https://nthtaweedvheudujxhki.supabase.co";

export function ConfigStatus() {
  // Check if the Supabase URL looks valid
  const isValidUrl = SUPABASE_URL.startsWith('https://') && SUPABASE_URL.includes('.supabase.co');
  
  // Check if we're in a development environment
  const isDevelopment = window.location.hostname === 'localhost' || 
                       window.location.hostname === '127.0.0.1' ||
                       window.location.hostname.includes('figma');

  function openSupabaseDashboard() {
    window.open(SUPABASE_URL.replace('.supabase.co', '.supabase.co/project/default'), '_blank');
  }

  function openDatabaseSetup() {
    window.open('/DATABASE_SETUP.md', '_blank');
  }

  if (!isValidUrl) {
    return (
      <div className="p-4">
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-3">
              <div>
                <strong>Invalid Supabase Configuration</strong>
              </div>
              <div className="text-sm text-red-700">
                The Supabase URL appears to be invalid. Please check your configuration:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Verify your Supabase project URL</li>
                  <li>Ensure your API keys are correct</li>
                  <li>Check that your project is active</li>
                </ul>
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={openSupabaseDashboard}
                  className="border-red-300 text-red-700 hover:bg-red-100"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Supabase Dashboard
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={openDatabaseSetup}
                  className="border-red-300 text-red-700 hover:bg-red-100"
                >
                  Setup Guide
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Development mode indicator removed

  return null;
}