import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { AuthScreen } from "./components/AuthScreen";
import { VerifyScreen } from "./components/VerifyScreen";
import { EmailConfirmationSuccess } from "./components/EmailConfirmationSuccess";
import { ProfileEditor } from "./components/ProfileEditor";
import { DeviceConnection } from "./components/DeviceConnection";
import { SlotsScreen } from "./components/SlotsScreen";
import { Spinner } from "./components/Spinner";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoadingTimeout } from "./components/LoadingTimeout";
import { Toaster } from "./components/ui/sonner";
import { DatabaseStatus } from "./components/DatabaseStatus";
import { ConnectionStatus } from "./components/ConnectionStatus";
import { ConfigStatus } from "./components/ConfigStatus";
import { DebugAuthCallback } from "./components/DebugAuthCallback";
import { toast } from "sonner@2.0.3";

/* ========== CONFIG ========== */
const SUPABASE_URL = "https://nthtaweedvheudujxhki.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im50aHRhd2VlZHZoZXVkdWp4aGtpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2OTcyMTUsImV4cCI6MjA3NDI3MzIxNX0.759shzNZgUTXPVVgYeHHbiQzfUx8A8zxtEz73g7j15U";

// Create Supabase client with better error handling
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'apikey': SUPABASE_ANON_KEY,
    }
  }
});

// Connection test function
export async function testSupabaseConnection(): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.from('profiles').select('count').limit(1);
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Connection failed' };
  }
}
export const NUM_SLOTS = 6;

// Types
export interface User {
  id: string;
  email?: string;
}

export interface Profile {
  user_id: string;
  app_user_name: string;
  box_user_name: string;
  relation: string;
  age?: number;
  voice_language: string;
  disease?: string;
  alert?: string;
}

export interface PillTime {
  time: string;
  count: number;
}

export interface Schedule {
  [key: number]: PillTime[];
}

export type Stage = "auth" | "profile" | "device" | "slots" | "verify" | "email-success";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<Stage>("auth");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [deviceId, setDeviceId] = useState("");
  const [deviceConnected, setDeviceConnected] = useState(false);
  const [slots, setSlots] = useState<Schedule>({});
  const [showTimeout, setShowTimeout] = useState(false);
  const [emailConfirmationType, setEmailConfirmationType] = useState<"signup" | "recovery" | null>(null);
  const [showDebug, setShowDebug] = useState(false);
  
  // Use ref to track bootLoad state more reliably
  const bootLoadingRef = React.useRef(false);
  const mountedRef = React.useRef(true);
  
  // Stable bootLoad function using useCallback
  const bootLoad = React.useCallback(async (u: User) => {
    if (bootLoadingRef.current) {
      console.log("bootLoad already in progress, skipping");
      return;
    }
    
    bootLoadingRef.current = true;
    setLoading(true);
    
    const timeoutId = setTimeout(() => {
      console.error("bootLoad timeout - taking too long");
      setShowTimeout(true);
      setLoading(false);
      bootLoadingRef.current = false;
    }, 15000);
    
    try {
      console.log("bootLoad: Loading profile for user", u.id);
      
      // Create timeout promises for database queries
      const createTimeoutPromise = (ms: number) => new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database query timeout')), ms));
      
      // Test connection first
      const connectionTest = await testSupabaseConnection();
      if (!connectionTest.success) {
        console.error("Supabase connection failed:", connectionTest.error);
        toast.error("Cannot connect to database. Please check your internet connection.");
        setProfile(null);
        setStage("profile");
        return;
      }

      // Check profile with timeout and retry logic
      let profileData = null;
      let profileError = null;
      
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const profilePromise = supabase
            .from("profiles")
            .select("*")
            .eq("user_id", u.id)
            .maybeSingle();
          
          const { data: p, error: pErr } = await Promise.race([
            profilePromise,
            createTimeoutPromise(10000)
          ]) as any;
          
          profileData = p;
          profileError = pErr;
          break; // Success, exit retry loop
          
        } catch (err: any) {
          console.warn(`Profile query attempt ${attempt} failed:`, err);
          if (attempt === 2) {
            profileError = err;
          } else {
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }

      if (profileError) {
        console.error("Profile query error:", profileError);
        if (profileError.message?.includes("Failed to fetch")) {
          toast.error("Network connection error. Please check your internet connection and try again.");
        } else if (profileError.code === "42501" || profileError.message?.includes("permission denied")) {
          toast.error("Database access denied. Please check your database policies.");
        } else if (profileError.code === "PGRST116" || profileError.message?.includes("No rows found")) {
          // No profile found - this is expected for new users
          console.log("No profile found - new user");
        } else if (profileError.message === 'Database query timeout') {
          toast.error("Database is taking too long to respond. Please try again.");
        } else {
          toast.error("Database error: " + (profileError.message || "Unknown error"));
        }
      }

      if (!profileData) {
        console.log("No profile found, redirecting to profile creation");
        setProfile(null);
        setStage("profile");
        return;
      }

      console.log("Profile loaded:", profileData);
      setProfile(profileData);

      // Try to load device with timeout and retry logic
      let deviceData = null;
      let deviceError = null;
      
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const devicePromise = supabase
            .from("devices")
            .select("*")
            .eq("owner_user_id", u.id)
            .eq("connected", true)
            .limit(1)
            .maybeSingle();

          const { data: dev, error: devErr } = await Promise.race([
            devicePromise,
            createTimeoutPromise(10000)
          ]) as any;
          
          deviceData = dev;
          deviceError = devErr;
          break; // Success, exit retry loop
          
        } catch (err: any) {
          console.warn(`Device query attempt ${attempt} failed:`, err);
          if (attempt === 2) {
            deviceError = err;
          } else {
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }

      if (deviceError) {
        console.error("Device query error:", deviceError);
        if (deviceError.message?.includes("Failed to fetch")) {
          toast.error("Network error loading device data. Please check your connection.");
        } else if (deviceError.code === "42501" || deviceError.message?.includes("permission denied")) {
          toast.error("Database access denied for devices. Please check your database policies.");
        } else if (deviceError.code !== "PGRST116" && !deviceError.message?.includes("No rows found")) {
          // Only show error if it's not just "no devices found"
          if (deviceError.message === 'Database query timeout') {
            toast.error("Device loading timeout - please try again");
          } else {
            console.error("Unexpected device error:", deviceError);
          }
        }
      }

      if (deviceData) {
        console.log("Device found:", deviceData);
        setDeviceId(deviceData.device_id);
        setDeviceConnected(true);
        
        // Ensure schedule is properly formatted
        if (deviceData.schedule && typeof deviceData.schedule === 'object') {
          setSlots(deviceData.schedule);
        } else {
          setSlots(defaultEmptySchedule());
        }
        setStage("slots");
      } else {
        console.log("No device found, redirecting to device setup");
        setStage("device");
      }
      
    } catch (err: any) {
      console.error("bootLoad error:", err);
      if (err.message === 'Database query timeout') {
        toast.error("Profile loading timeout - please try again");
      }
      setProfile(null);
      setStage("profile");
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
      bootLoadingRef.current = false;
    }
  }, []);

  // Debounced bootLoad to prevent rapid successive calls
  const debouncedBootLoad = React.useCallback((u: User) => {
    // Simple timeout-based debouncing
    if (bootLoadingRef.current) return;
    setTimeout(() => bootLoad(u), 100);
  }, [bootLoad]);

  useEffect(() => {
    mountedRef.current = true;
    let abortController = new AbortController();
    
    // Check for URL parameters that indicate email confirmation or password reset
    const urlParams = new URLSearchParams(window.location.search);
    const accessToken = urlParams.get('access_token');
    const refreshToken = urlParams.get('refresh_token');
    const type = urlParams.get('type');
    const debugMode = urlParams.get('debug') === 'true';
    
    async function initializeAuth() {
      try {
        // Check for debug mode first
        if (debugMode) {
          console.log('Debug mode enabled - showing URL debug info');
          setShowDebug(true);
          setLoading(false);
          return;
        }

        // Handle email confirmation or password reset from URL
        if (accessToken && refreshToken && type) {
          console.log('Handling auth callback:', type);
          
          try {
            const authPromise = supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Auth callback timeout')), 15000)
            );
            
            const { data, error } = await Promise.race([authPromise, timeoutPromise]) as any;
            
            if (!mountedRef.current) return;
            
            if (error) {
              console.error('Auth callback error:', error);
              let errorMessage = 'Authentication failed';
              
              if (error.message?.includes('expired')) {
                errorMessage = 'This link has expired. Please request a new one.';
              } else if (error.message?.includes('Invalid')) {
                errorMessage = 'This link is invalid. Please request a new one.';
              } else {
                errorMessage = 'Authentication failed: ' + error.message;
              }
              
              toast.error(errorMessage);
              setStage("auth");
              setLoading(false);
            } else if (data.user) {
              // Validate the type parameter
              if (type === 'signup' || type === 'recovery') {
                setEmailConfirmationType(type);
                setStage('email-success');
                
                // Clear URL parameters
                window.history.replaceState({}, document.title, window.location.pathname);
                
                setUser(data.user);
                setLoading(false);
                
                // Show success message
                const message = type === 'signup' 
                  ? 'Email confirmed successfully! Welcome to Smart PillBox.' 
                  : 'Password reset successful! You can now use your new password.';
                toast.success(message);
              } else {
                console.warn('Unknown auth callback type:', type);
                toast.error('Unknown authentication type. Please try signing in manually.');
                setStage("auth");
                setLoading(false);
              }
            } else {
              console.warn('Auth callback succeeded but no user returned');
              toast.error('Authentication completed but no user found. Please try signing in.');
              setStage("auth");
              setLoading(false);
            }
          } catch (err: any) {
            console.error('Auth callback exception:', err);
            toast.error('Failed to process authentication link. Please try again.');
            setStage("auth");
            setLoading(false);
          }
          return;
        }
        
        // Regular session check with timeout and retry
        let session = null;
        let sessionError = null;
        
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            const sessionPromise = supabase.auth.getSession();
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Session fetch timeout')), 10000)
            );
            
            const { data } = await Promise.race([sessionPromise, timeoutPromise]) as any;
            session = data.session;
            break; // Success, exit retry loop
            
          } catch (err: any) {
            console.warn(`Session fetch attempt ${attempt} failed:`, err);
            sessionError = err;
            if (attempt === 1) {
              // Wait before retry
              await new Promise(resolve => setTimeout(resolve, 1000));
            }
          }
        }
        
        if (sessionError && !session) {
          console.error('Session initialization failed:', sessionError);
          if (sessionError.message?.includes('Failed to fetch')) {
            toast.error('Network connection error. Please check your internet connection.');
          }
        }
        
        if (!mountedRef.current) return;
        
        if (session?.user) {
          setUser(session.user);
          // Let the auth state change handler deal with bootLoad to avoid duplication
        } else {
          setUser(null);
          setStage("auth");
          setLoading(false);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (mountedRef.current) {
          setUser(null);
          setStage("auth");
          setLoading(false);
          toast.error('Failed to initialize authentication');
        }
      }
    }

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mountedRef.current) return;
      
      if (session?.user) {
        setUser(session.user);
        // Use debounced bootload to prevent rapid calls
        debouncedBootLoad(session.user);
      } else {
        setUser(null);
        setProfile(null);
        setDeviceId("");
        setDeviceConnected(false);
        setSlots({});
        setStage("auth");
        setLoading(false);
        bootLoadingRef.current = false;
      }
    });

    return () => {
      mountedRef.current = false;
      abortController.abort();
      subscription.unsubscribe();
    };
  }, [debouncedBootLoad]);

  const defaultEmptySchedule = React.useCallback((): Schedule => {
    const s: Schedule = {};
    for (let i = 0; i < NUM_SLOTS; i++) {
      s[i] = [];
    }
    return s;
  }, []);

  const retryBootLoad = React.useCallback(() => {
    if (user && !bootLoadingRef.current) {
      console.log("Manual retry of bootLoad");
      setShowTimeout(false);
      bootLoad(user);
    }
  }, [user, bootLoad]);

  const appProps = React.useMemo(() => ({
    user,
    profile,
    setProfile,
    deviceId,
    setDeviceId,
    deviceConnected,
    setDeviceConnected,
    slots,
    setSlots,
    stage,
    setStage,
    defaultEmptySchedule,
    bootLoad,
    retryBootLoad,
    isBootLoading: bootLoadingRef.current,
  }), [
    user,
    profile,
    deviceId,
    deviceConnected,
    slots,
    stage,
    defaultEmptySchedule,
    bootLoad,
    retryBootLoad
  ]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen">
        <ConfigStatus />
        <ConnectionStatus />
        <DatabaseStatus />
        {showDebug ? (
          <DebugAuthCallback onClose={() => {
            setShowDebug(false);
            // Clear debug parameter and reload
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete('debug');
            window.history.replaceState({}, document.title, newUrl.toString());
            window.location.reload();
          }} />
        ) : showTimeout ? (
          <LoadingTimeout onRetry={retryBootLoad} isRetrying={bootLoadingRef.current} />
        ) : loading ? (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center space-y-4">
              <Spinner />
              <p className="text-muted-foreground">Loading Smart PillBox...</p>
            </div>
          </div>
        ) : !user ? (
          <AuthScreen {...appProps} />
        ) : stage === "email-success" ? (
          <EmailConfirmationSuccess 
            type={emailConfirmationType!} 
            onContinue={() => {
              setEmailConfirmationType(null);
              if (user) {
                bootLoad(user);
              }
            }} 
          />
        ) : stage === "verify" ? (
          <VerifyScreen {...appProps} />
        ) : stage === "profile" ? (
          <ProfileEditor {...appProps} />
        ) : stage === "device" ? (
          <DeviceConnection {...appProps} />
        ) : stage === "slots" ? (
          <SlotsScreen {...appProps} />
        ) : (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-xl mb-4">Smart PillBox Ready</h2>
              <p className="text-muted-foreground">Application is ready to use.</p>
            </div>
          </div>
        )}
      </div>
      <Toaster />
    </ErrorBoundary>
  );
}