import React from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";

export default function Settings() {
  return (
    <div className="p-8 max-w-4xl mx-auto flex flex-col gap-8 w-full">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your platform preferences and API keys.</p>
      </div>

      <div className="grid gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Agent Configuration</CardTitle>
            <CardDescription>
              Configure default behaviors for the AI discovery pipeline.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-32 flex items-center justify-center border border-dashed border-border rounded-md text-muted-foreground bg-muted/20 text-sm">
              Settings interface placeholder
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>API Integrations</CardTitle>
            <CardDescription>
              Manage connections to external data providers (Apollo, Clearbit, LinkedIn).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-32 flex items-center justify-center border border-dashed border-border rounded-md text-muted-foreground bg-muted/20 text-sm">
              Integration settings placeholder
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
