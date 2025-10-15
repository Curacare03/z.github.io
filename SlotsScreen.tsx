import React, { useEffect, useState } from "react";
import { supabase, NUM_SLOTS } from "../App";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { SlotEditorDialog } from "./SlotEditorDialog";
import { ScheduleStats } from "./ScheduleStats";
import { EditDialog } from "./EditDialog";
import { AlertManager } from "./AlertManager";
import { toast } from "sonner@2.0.3";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { User, Profile, Schedule, PillTime } from "../App";

interface SlotsScreenProps {
  user: User | null;
  profile: Profile | null;
  setProfile: (profile: Profile) => void;
  deviceId: string;
  setDeviceId: (id: string) => void;
  slots: Schedule;
  setSlots: (slots: Schedule) => void;
}

export function SlotsScreen({ user, profile, setProfile, deviceId, setDeviceId, slots, setSlots }: SlotsScreenProps) {
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [showAlertManager, setShowAlertManager] = useState(false);

  useEffect(() => {
    setSlots((prev) => {
      const s = { ...prev };
      let changed = false;
      for (let i = 0; i < NUM_SLOTS; i++) {
        if (!s.hasOwnProperty(i)) {
          s[i] = [];
          changed = true;
        }
      }
      if (changed) return s;
      return prev;
    });
  }, [setSlots]);

  async function saveSlot(slotIndex: number, list: PillTime[]) {
    const next = { ...slots, [slotIndex]: list };
    setSlots(next);

    console.log("Saving schedule for slot", slotIndex, ":", list);
    console.log("Full schedule being saved:", next);

    const payload = {
      schedule: next,
      last_synced_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("devices")
      .update(payload)
      .eq("device_id", deviceId);

    if (error) {
      console.error("saveSlot error:", error);
      if (error.code === "42501" || error.message?.includes("permission denied")) {
        toast.error("Database permission denied. Please check your database policies.");
      } else {
        toast.error("Failed to save schedule: " + (error.message || "Unknown error"));
      }
    } else {
      console.log("Schedule saved successfully to database");
      toast.success(`Slot ${slotIndex + 1} schedule saved & synced to cloud`);
    }
  }

  async function syncNow() {
    try {
      // Update device schedule
      const { error: deviceError } = await supabase
        .from("devices")
        .update({
          schedule: slots,
          last_synced_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("device_id", deviceId);

      if (deviceError) {
        console.error("Device sync error:", deviceError);
        toast.error("Device sync failed: " + (deviceError.message || "Unknown error"));
        return;
      }

      // Also update profile updated_at timestamp
      if (user && profile) {
        const { error: profileError } = await supabase
          .from("profiles")
          .update({
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        if (profileError) {
          console.error("Profile sync error:", profileError);
          // Don't return, we still want to show success for device sync
        }
      }
      
      const totalTimes = Object.values(slots).reduce((acc, slotData) => acc + slotData.length, 0);
      toast.success(`Synced ${totalTimes} medication times with cloud — device will pick up changes immediately`);
    } catch (err) {
      console.error("Sync error:", err);
      toast.error("Sync failed - please try again");
    }
  }

  function exportSchedule() {
    const scheduleData = {
      device_id: deviceId,
      box_user: profile?.box_user_name,
      app_user: profile?.app_user_name,
      exported_at: new Date().toISOString(),
      schedule: slots,
    };
    
    const dataStr = JSON.stringify(scheduleData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `pillbox-schedule-${deviceId}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success("Schedule exported successfully");
  }

  function clearAllSlots() {
    if (window.confirm("Are you sure you want to clear all medication schedules? This cannot be undone.")) {
      const emptySchedule: Schedule = {};
      for (let i = 0; i < NUM_SLOTS; i++) {
        emptySchedule[i] = [];
      }
      setSlots(emptySchedule);
      toast.info("All slots cleared. Don't forget to sync with device.");
    }
  }

  function openSlotEditor(slotIndex: number) {
    setEditingSlot(slotIndex);
    setDialogOpen(true);
  }

  function closeSlotEditor() {
    setDialogOpen(false);
    setEditingSlot(null);
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-semibold">Device: {deviceId}</h2>
            <div className="text-sm text-muted-foreground mt-1">
              Box user: <span className="font-medium">{profile?.box_user_name}</span> • Managed by:{" "}
              <span className="font-medium">{profile?.app_user_name}</span>
            </div>
            {profile?.relation && (
              <div className="text-xs text-muted-foreground mt-1">
                Relation: {profile.relation}
                {profile.age && ` • Age: ${profile.age}`}
                {profile.voice_language && ` • Language: ${profile.voice_language}`}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={syncNow} className="bg-blue-600 hover:bg-blue-700">
              Sync Now
            </Button>
            <Button variant="outline" onClick={() => setEditDialogOpen(true)} size="sm">
              Edit
            </Button>
            <Button variant="outline" onClick={exportSchedule} size="sm">
              Export
            </Button>
            <Button variant="outline" onClick={clearAllSlots} size="sm" className="text-red-600 hover:text-red-700">
              Clear All
            </Button>
            <Button variant="outline" onClick={() => supabase.auth.signOut()}>
              Sign out
            </Button>
          </div>
        </div>

        <ScheduleStats slots={slots} numSlots={NUM_SLOTS} />

        {/* Alert Manager Section */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => setShowAlertManager(!showAlertManager)}
            className="w-full flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              {profile?.alert ? (
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-amber-500 rounded-full animate-pulse"></span>
                  Alert System (Active Alert)
                </span>
              ) : (
                "Alert System"
              )}
            </span>
            {showAlertManager ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          {showAlertManager && (
            <div className="mt-4">
              <AlertManager user={user} profile={profile} onProfileUpdate={setProfile} />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: NUM_SLOTS }).map((_, i) => {
            const slotData = slots[i] || [];
            const hasData = slotData.length > 0;
            
            return (
              <Card
                key={i}
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02] ${
                  hasData 
                    ? 'bg-blue-50 border-blue-200 hover:bg-blue-100' 
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
                onClick={() => openSlotEditor(i)}
              >
                <CardContent className="p-4">
                  <div className={`font-semibold mb-3 text-lg ${
                    hasData ? 'text-blue-900' : 'text-gray-600'
                  }`}>
                    Slot {i + 1}
                  </div>
                  <div className="space-y-1">
                    {slotData.length === 0 ? (
                      <div className="text-gray-400 italic text-sm">
                        No times set
                        <div className="text-xs mt-1">Click to add</div>
                      </div>
                    ) : (
                      <>
                        {slotData.slice(0, 3).map((it, idx) => (
                          <div key={idx} className="text-sm font-medium text-gray-700">
                            <span className="text-blue-600">{it.time}</span> × {it.count} pills
                          </div>
                        ))}
                        {slotData.length > 3 && (
                          <div className="text-xs text-gray-600 mt-2 font-medium">
                            +{slotData.length - 3} more times
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-200">
                    <div className="text-xs text-gray-500">
                      Total: {slotData.reduce((sum, item) => sum + item.count, 0)} pills/day
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <SlotEditorDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        slotIndex={editingSlot}
        initialList={editingSlot !== null ? slots[editingSlot] || [] : []}
        onSave={saveSlot}
        onClose={closeSlotEditor}
      />

      <EditDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        user={user}
        profile={profile}
        deviceId={deviceId}
        onProfileUpdate={setProfile}
        onDeviceUpdate={setDeviceId}
      />
    </div>
  );
}