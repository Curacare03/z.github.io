import React, { useState } from "react";
import { supabase } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Spinner } from "./Spinner";
import { toast } from "sonner@2.0.3";
import type { User, Profile, Stage } from "../App";

interface ProfileEditorProps {
  user: User | null;
  profile: Profile | null;
  setProfile: (profile: Profile) => void;
  setStage: (stage: Stage) => void;
}

export function ProfileEditor({ user, profile, setProfile, setStage }: ProfileEditorProps) {
  const [form, setForm] = useState({
    box_user_name: profile?.box_user_name || "",
    app_user_name: profile?.app_user_name || "",
    relation: profile?.relation || "",
    age: profile?.age?.toString() || "",
    voice_language: profile?.voice_language || "en-US",
    disease: profile?.disease || "",
  });
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      toast.error("Sign in first");
      return;
    }
    if (!form.box_user_name || !form.app_user_name) {
      toast.error("Enter required fields");
      return;
    }

    setSaving(true);
    
    try {
      const payload = {
        user_id: user.id,
        app_user_name: form.app_user_name.trim(),
        box_user_name: form.box_user_name.trim(),
        relation: form.relation.trim() || null,
        age: form.age ? parseInt(form.age, 10) : null,
        voice_language: form.voice_language,
        disease: form.disease.trim() || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      console.log("Saving profile payload:", payload);

      // Use upsert to handle existing profiles with timeout
      const upsertPromise = supabase
        .from("profiles")
        .upsert(payload);
        
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile save timeout')), 15000)
      );
      
      const { data, error } = await Promise.race([upsertPromise, timeoutPromise]) as any;

      if (error) {
        console.error("Profile save error:", error);
        if (error.code === "42501" || error.message?.includes("permission denied")) {
          toast.error("Database permission denied. Please check your database policies for the profiles table.");
        } else if (error.code === "23505") {
          toast.error("Profile already exists. Please contact support.");
        } else {
          toast.error("Save failed: " + (error.message || "Unknown error"));
        }
        return;
      }

      console.log("Profile save result:", data);

      if (data && data.length > 0) {
        setProfile(data[0]);
        setStage("device");
        toast.success("Profile saved successfully!");
      } else {
        // Sometimes data is null on upsert, try to fetch the profile
        try {
          const { data: fetchedProfile, error: fetchError } = await supabase
            .from("profiles")
            .select("*")
            .eq("user_id", user.id)
            .single();
          
          if (fetchError) {
            console.error("Profile fetch error:", fetchError);
            toast.error("Profile may have been saved, but couldn't retrieve it. Please refresh the page.");
            return;
          }
          
          if (fetchedProfile) {
            setProfile(fetchedProfile);
            setStage("device");
            toast.success("Profile saved successfully!");
          } else {
            toast.error("Profile saved but couldn't retrieve data. Please refresh the page.");
          }
        } catch (fetchError) {
          console.error("Profile fetch error:", fetchError);
          toast.error("Profile may have been saved, but there was an error retrieving it. Please refresh the page.");
        }
      }
    } catch (err: any) {
      console.error("Profile save error:", err);
      if (err.message === 'Profile save timeout') {
        toast.error("Profile save timed out - please try again");
      } else {
        toast.error(err.message || "Save failed - please try again");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Profile Setup</CardTitle>
          <div className="text-sm text-muted-foreground">
            Tell us about the pill box user (this is typically done once during initial setup)
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="box-user">Box user name * <span className="text-xs text-muted-foreground">(Person who will use the pill box)</span></Label>
              <Input
                id="box-user"
                placeholder="e.g., Grandma, John, Mom"
                value={form.box_user_name}
                onChange={(e) =>
                  setForm({ ...form, box_user_name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="app-user">Your name (app user) * <span className="text-xs text-muted-foreground">(Person managing the medication)</span></Label>
              <Input
                id="app-user"
                placeholder="e.g., Sarah, Dr. Smith, Caregiver"
                value={form.app_user_name}
                onChange={(e) =>
                  setForm({ ...form, app_user_name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="relation">Relation <span className="text-xs text-muted-foreground">(Your relationship to the box user)</span></Label>
              <Input
                id="relation"
                placeholder="e.g., Daughter, Son, Nurse, Doctor"
                value={form.relation}
                onChange={(e) => setForm({ ...form, relation: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Age of box user</Label>
              <Input
                id="age"
                type="number"
                placeholder="Age"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="language">Voice language</Label>
              <Select
                value={form.voice_language}
                onValueChange={(value) =>
                  setForm({ ...form, voice_language: value })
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
              <Label htmlFor="disease">Specific disease / notes</Label>
              <Input
                id="disease"
                placeholder="Disease or notes"
                value={form.disease}
                onChange={(e) => setForm({ ...form, disease: e.target.value })}
              />
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => supabase.auth.signOut()}
              >
                Sign out
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner sm /> : "Save & Continue"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}