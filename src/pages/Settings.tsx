import { Card } from "@/components/ui/card";
import { Settings as SettingsIcon } from "lucide-react";

export default function Settings() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Configure your workspace. More options coming soon.
        </p>
      </div>

      <Card className="p-12 text-center bg-gradient-card border-border/60 shadow-soft">
        <SettingsIcon className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
        <p className="text-sm font-medium">No settings available yet</p>
        <p className="text-xs text-muted-foreground mt-2">
          This page will host preferences, integrations, and workspace settings.
        </p>
      </Card>
    </div>
  );
}
