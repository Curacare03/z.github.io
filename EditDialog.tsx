import React, { useState } from "react";
import { supabase } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Spinner } from "./Spinner";
import { toast } from "sonner@2.0.3";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import type { User, Profile } from "../App";

interface EditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  profile: Profile | null;
  deviceId: string;
  onProfileUpdate: (profile: Profile) => void;
  onDeviceUpdate: (deviceId: string) => void;
}

export function EditDialog({
  open,
  onOpenChange,
  user,
  profile,
  deviceId,
  onProfileUpdate,
  onDeviceUpdate,
}: EditDialogProps) {
  const [profileForm, setProfileForm] = useState({
    box_user_name: profile?.box_user_name || "",
    app_user_name: profile?.app_user_name || "",
    relation: profile?.relation || "",
    age: profile?.age?.toString() || "",
    voice_language: profile?.voice_language || "en-US",
    disease: profile?.disease || "",
  });
  const [newDeviceId, setNewDeviceId] = useState(deviceId);
  const [saving, setSaving] = useState(false);

  // Sync state with props when they change
  React.useEffect(() => {
    if (profile) {
      setProfileForm({
        box_user_name: profile.box_user_name || "",
        app_user_name: profile.app_user_name || "",
        relation: profile.relation || "",
        age: profile.age?.toString() || "",
        voice_language: profile.voice_language || "en-US",
        disease: profile.disease || "",
      });
    }
  }, [profile]);

  React.useEffect(() => {
    setNewDeviceId(deviceId);
  }, [deviceId]);

  async function saveProfile() {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }
    if (!profileForm.box_user_name || !profileForm.app_user_name) {
      toast.error("Box user name and app user name are required");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        user_id: user.id,
        app_user_name: profileForm.app_user_name.trim(),
        box_user_name: profileForm.box_user_name.trim(),
        relation: profileForm.relation.trim() || null,
        age: profileForm.age ? parseInt(profileForm.age, 10) : null,
        voice_language: profileForm.voice_language,
        disease: profileForm.disease.trim() || null,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("profiles")
        .update(payload)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) {
        console.error("Profile update error:", error);
        toast.error("Failed to update profile: " + error.message);
        return;
      }

      if (data) {
        onProfileUpdate(data);
        toast.success("Profile updated successfully!");
      }
    } catch (err: any) {
      console.error("Profile update error:", err);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  async function saveDevice() {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }
    if (!newDeviceId.trim()) {
      toast.error("Device ID cannot be empty");
      return;
    }

    if (newDeviceId.trim() === deviceId) {
      toast.info("Device ID is the same, no changes made");
      return;
    }

    setSaving(true);
    try {
      // First, check if new device ID already exists
      const { data: existingDevice } = await supabase
        .from("devices")
        .select("*")
        .eq("device_id", newDeviceId.trim())
        .maybeSingle();

      if (existingDevice && existingDevice.owner_user_id !== user.id) {
        toast.error("This device ID is already connected to another account");
        setSaving(false);
        return;
      }

      // Delete old device
      const { error: deleteError } = await supabase
        .from("devices")
        .delete()
        .eq("device_id", deviceId);

      if (deleteError) {
        console.error("Delete old device error:", deleteError);
        toast.error("Failed to disconnect old device: " + deleteError.message);
        setSaving(false);
        return;
      }

      // Get the old device data to preserve schedule
      const { data: oldDevice } = await supabase
        .from("devices")
        .select("*")
        .eq("device_id", deviceId)
        .maybeSingle();

      // Create/update new device
      const now = new Date().toISOString();
      const payload = {
        device_id: newDeviceId.trim(),
        owner_user_id: user.id,
        connected: true,
        connected_at: now,
        schedule: oldDevice?.schedule || {},
        last_synced_at: now,
        created_at: now,
        updated_at: now,
      };

      const { error: upsertError } = await supabase
        .from("devices")
        .upsert(payload);

      if (upsertError) {
        console.error("Device update error:", upsertError);
        toast.error("Failed to update device: " + upsertError.message);
        return;
      }

      onDeviceUpdate(newDeviceId.trim());
      toast.success("Device ID updated successfully!");
    } catch (err: any) {
      console.error("Device update error:", err);
      toast.error("Failed to update device");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Settings</DialogTitle>
          <DialogDescription>
            Update your profile information or change the connected device
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">Profile Details</TabsTrigger>
            <TabsTrigger value="device">Device ID</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="edit-box-user">
                Box user name *{" "}
                <span className="text-xs text-muted-foreground">
                  (Person who will use the pill box)
                </span>
              </Label>
              <Input
                id="edit-box-user"
                placeholder="e.g., Grandma, John, Mom"
                value={profileForm.box_user_name}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, box_user_name: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-app-user">
                Your name (app user) *{" "}
                <span className="text-xs text-muted-foreground">
                  (Person managing the medication)
                </span>
              </Label>
              <Input
                id="edit-app-user"
                placeholder="e.g., Sarah, Dr. Smith, Caregiver"
                value={profileForm.app_user_name}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, app_user_name: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-relation">
                Relation{" "}
                <span className="text-xs text-muted-foreground">
                  (Your relationship to the box user)
                </span>
              </Label>
              <Input
                id="edit-relation"
                placeholder="e.g., Daughter, Son, Nurse, Doctor"
                value={profileForm.relation}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, relation: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-age">Age of box user</Label>
              <Input
                id="edit-age"
                type="number"
                placeholder="Age"
                value={profileForm.age}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, age: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-language">Voice language</Label>
              <Select
                value={profileForm.voice_language}
                onValueChange={(value) =>
                  setProfileForm({ ...profileForm, voice_language: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en-US">English (en-US)</SelectItem>
                  <SelectItem value="hi-IN">Hindi (hi-IN)</SelectItem>
                  <SelectItem value="ta-IN">Tamil (ta-IN)</SelectItem>
                  <SelectItem value="te-IN">Telugu (te-IN)</SelectItem>
                  <SelectItem value="kn-IN">Kannada (kn-IN)</SelectItem>
                  <SelectItem value="ml-IN">Malayalam (ml-IN)</SelectItem>
                  <SelectItem value="bn-IN">Bengali (bn-IN)</SelectItem>
                  <SelectItem value="es-ES">Spanish (es-ES)</SelectItem>
                  <SelectItem value="fr-FR">French (fr-FR)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-disease">Specific disease / notes</Label>
              <Input
                id="edit-disease"
                placeholder="Disease or notes"
                value={profileForm.disease}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, disease: e.target.value })
                }
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={saveProfile} disabled={saving}>
                {saving ? <Spinner sm /> : "Save Profile"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="device" className="space-y-4 mt-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
              <div className="text-sm text-amber-800">
                <strong>⚠️ Warning:</strong> Changing the device ID will disconnect
                the current device and connect to a new one. Your schedule will be
                transferred to the new device.
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-device-id">Current Device ID</Label>
              <Input
                id="current-device-id"
                value={deviceId}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-device-id">New Device ID</Label>
              <Input
                id="edit-device-id"
                placeholder="e.g., PB-1234-5678"
                value={newDeviceId}
                onChange={(e) => setNewDeviceId(e.target.value.toUpperCase())}
                className="font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                onClick={saveDevice}
                disabled={saving || !newDeviceId.trim()}
                variant="destructive"
              >
                {saving ? <Spinner sm /> : "Update Device"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
