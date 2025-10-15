import React, { useState } from "react";
import { supabase } from "../App";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Spinner } from "./Spinner";
import { toast } from "sonner@2.0.3";
import { AlertTriangle, Bell, CheckCircle2 } from "lucide-react";
import type { User, Profile } from "../App";

interface AlertManagerProps {
  user: User | null;
  profile: Profile | null;
  onProfileUpdate: (profile: Profile) => void;
}

export function AlertManager({ user, profile, onProfileUpdate }: AlertManagerProps) {
  const [alertMessage, setAlertMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);

  async function sendAlert() {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }
    if (!alertMessage.trim()) {
      toast.error("Please enter an alert message");
      return;
    }

    setSending(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({
          alert: alertMessage.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) {
        console.error("Alert send error:", error);
        toast.error("Failed to send alert: " + error.message);
        return;
      }

      if (data) {
        onProfileUpdate(data);
        toast.success("Alert sent! Email notification should arrive shortly.");
        setAlertMessage("");
      }
    } catch (err: any) {
      console.error("Alert send error:", err);
      toast.error("Failed to send alert");
    } finally {
      setSending(false);
    }
  }

  async function clearAlert() {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }

    setClearing(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({
          alert: null,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) {
        console.error("Alert clear error:", error);
        toast.error("Failed to clear alert: " + error.message);
        return;
      }

      if (data) {
        onProfileUpdate(data);
        toast.success("Alert cleared");
      }
    } catch (err: any) {
      console.error("Alert clear error:", err);
      toast.error("Failed to clear alert");
    } finally {
      setClearing(false);
    }
  }

  const hasActiveAlert = profile?.alert && profile.alert.trim() !== "";

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-blue-600" />
          <CardTitle>Alert System</CardTitle>
        </div>
        <CardDescription>
          Send email alerts for medication reminders, emergencies, or important notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasActiveAlert && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-amber-900">Active Alert</p>
              <p className="text-sm text-amber-700 mt-1">{profile.alert}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={clearAlert}
                disabled={clearing}
                className="mt-2"
              >
                {clearing ? <Spinner sm /> : "Clear Alert"}
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="alert-message">Alert Message</Label>
          <Textarea
            id="alert-message"
            placeholder="e.g., Patient missed morning medication - please check on them immediately"
            value={alertMessage}
            onChange={(e) => setAlertMessage(e.target.value)}
            rows={4}
            className="resize-none"
          />
          <p className="text-xs text-muted-foreground">
            This alert will be sent to {user?.email || "the registered email address"} 
            {profile?.box_user_name && ` regarding ${profile.box_user_name}`}
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800 space-y-2">
              <p><strong>How it works:</strong></p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Alert is saved to database</li>
                <li>Email notification sent automatically (if configured)</li>
                <li>Alert appears in app until cleared</li>
                <li>Physical devices can also trigger alerts</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-700 mb-2"><strong>Common Alert Scenarios:</strong></p>
          <div className="space-y-1 text-xs text-slate-600">
            <p>• Missed medication reminder</p>
            <p>• Low battery warning</p>
            <p>• Device connection lost</p>
            <p>• Emergency button pressed</p>
            <p>• Pills running low - refill needed</p>
          </div>
        </div>

        <Button
          onClick={sendAlert}
          disabled={sending || !alertMessage.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {sending ? <Spinner sm /> : "Send Alert"}
        </Button>

        <div className="text-xs text-muted-foreground">
          <strong>Note:</strong> For automated email alerts to work, you must configure the email 
          system following the instructions in <code className="bg-slate-100 px-1 py-0.5 rounded">EMAIL_ALERTS_SETUP.md</code>
        </div>
      </CardContent>
    </Card>
  );
}
