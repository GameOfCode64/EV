"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { readProfile, writeProfile, type Profile } from "@/lib/storage";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setProfile(readProfile());
  }, []);

  function onSave() {
    if (!profile) return;
    setSaving(true);
    setTimeout(() => {
      writeProfile(profile);
      setSaving(false);
    }, 400);
  }

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <div className="text-sm text-muted-foreground">
          Manage your account and vehicle
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Basic information</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Your name"
              value={profile?.name ?? ""}
              onChange={(e) =>
                setProfile((p) => (p ? { ...p, name: e.target.value } : p))
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={profile?.email ?? ""}
              onChange={(e) =>
                setProfile((p) => (p ? { ...p, email: e.target.value } : p))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vehicle</CardTitle>
          <CardDescription>Details and preferences</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="vehicle">Model</Label>
            <Input
              id="vehicle"
              placeholder="e.g., Tata Nexon EV"
              value={profile?.vehicleModel ?? ""}
              onChange={(e) =>
                setProfile((p) =>
                  p ? { ...p, vehicleModel: e.target.value } : p
                )
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="plate">Plate</Label>
            <Input
              id="plate"
              placeholder="DL 3C AB 1234"
              value={profile?.plate ?? ""}
              onChange={(e) =>
                setProfile((p) => (p ? { ...p, plate: e.target.value } : p))
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="connector">Preferred Connector</Label>
            <select
              id="connector"
              className="h-9 rounded-md border bg-background px-3 text-sm"
              value={profile?.preferredConnector ?? "CCS2"}
              onChange={(e) =>
                setProfile((p) =>
                  p
                    ? {
                        ...p,
                        preferredConnector: e.target
                          .value as Profile["preferredConnector"],
                      }
                    : p
                )
              }
            >
              <option value="CCS2">CCS2</option>
              <option value="Type 2">Type 2</option>
              <option value="CHAdeMO">CHAdeMO</option>
            </select>
          </div>
          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <div className="text-sm font-medium">Notifications</div>
              <div className="text-xs text-muted-foreground">
                Charging reminders and booking updates
              </div>
            </div>
            <Switch
              checked={!!profile?.notifications}
              onCheckedChange={(v) =>
                setProfile((p) => (p ? { ...p, notifications: v } : p))
              }
              aria-label="Enable notifications"
            />
          </div>

          <div className="flex justify-end">
            <Button disabled={!profile || saving} onClick={onSave}>
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
