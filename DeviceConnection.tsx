import React, { useState } from "react";
import { supabase } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Spinner } from "./Spinner";
import { toast } from "sonner@2.0.3";
import type { User, Stage, Schedule } from "../App";

interface DeviceConnectionProps {
  user: User | null;
  setDeviceId: (id: string) => void;
  setDeviceConnected: (connected: boolean) => void;
  setSlots: (slots: Schedule) => void;
  setStage: (stage: Stage) => void;
  defaultEmptySchedule: () => Schedule;
}

export function DeviceConnection({
  user,
  setDeviceId,
  setDeviceConnected,
  setSlots,
  setStage,
  defaultEmptySchedule,
}: DeviceConnectionProps) {
  const [boxNumber, setBoxNumber] = useState("");
  const [busy, setBusy] = useState(false);

  async function activateDevice() {
    if (!boxNumber) {
      toast.error("Enter the device id printed on the box");
      return;
    }
    if (!user) {
      toast.error("Sign in first");
      return;
    }

    setBusy(true);
    
    try {
      const now = new Date().toISOString();
      const payload = {
        device_id: boxNumber.trim(),
        owner_user_id: user.id,
        connected: true,
        connected_at: now,
        schedule: defaultEmptySchedule(),
        last_synced_at: now,
        created_at: now,
        updated_at: now,
      };

      console.log("Saving device payload:", payload);

      // Add timeout to device upsert
      const upsertPromise = supabase
        .from("devices")
        .upsert(payload);
        
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Device connection timeout')), 15000)
      );
      
      const { data, error } = await Promise.race([upsertPromise, timeoutPromise]) as any;
      if (error) {
        console.error("Device activation error:", error);
        if (error.code === "42501" || error.message?.includes("permission denied")) {
          toast.error("Database permission denied. Please check your database policies for the devices table.");
        } else if (error.code === "23505") {
          toast.error("This device ID is already connected to another account.");
        } else {
          toast.error("Could not activate device: " + (error.message || "Unknown error"));
        }
        return;
      }

      console.log("Device activation result:", data);
      
      setDeviceId(boxNumber.trim());
      setDeviceConnected(true);
      setSlots(defaultEmptySchedule());
      setStage("slots");
      toast.success("Device activated successfully! App is now connected to the pill box with cloud sync enabled.");
    } catch (err: any) {
      console.error("Device activation failed:", err);
      if (err.message === 'Device connection timeout') {
        toast.error("Device connection timed out - please try again");
      } else {
        toast.error("Device activation failed: " + (err.message || "Unknown error"));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Connect / Activate Pill Box</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <p className="text-muted-foreground">
              Enter the device ID printed on the physical pill box. Press{" "}
              <strong>Activate & Connect</strong> to pair this account to the box.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="text-sm text-blue-800">
                <strong>How to find your device ID:</strong>
                <ul className="mt-2 list-disc list-inside space-y-1">
                  <li>Look for a sticker on the bottom of your pill box</li>
                  <li>The ID is usually in format: PB-XXXX-XXXX</li>
                  <li>Enter exactly as shown (including dashes)</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="box-number">Box Number / Device ID</Label>
            <Input
              id="box-number"
              placeholder="e.g., PB-1234-5678"
              value={boxNumber}
              onChange={(e) => setBoxNumber(e.target.value.toUpperCase())}
              className="font-mono"
            />
          </div>
          
          <div className="flex flex-col gap-3">
            <Button 
              onClick={activateDevice} 
              disabled={busy || !boxNumber.trim()} 
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {busy ? <Spinner sm /> : "Activate & Connect (Emergency)"}
            </Button>
            <Button
              variant="outline"
              onClick={() => supabase.auth.signOut()}
              className="w-full"
            >
              Sign out
            </Button>
          </div>
          
          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>Note:</strong> Once connected, this device will sync with the cloud.</p>
            <p>You can manage medication schedules from this app, and the physical device will receive updates automatically.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}