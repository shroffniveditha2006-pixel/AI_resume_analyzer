import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, FileText, TrendingUp, Award } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/StatCard";
import { useAuth } from "@/context/AuthContext";
import { resumeStore } from "@/services/resumeStore";

export const Route = createFileRoute("/dashboard/profile")({ component: ProfilePage });

function ProfilePage() {
  const { user } = useAuth();
  const stats = resumeStore.getDashboardStats(user?.id);

  const fullName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const email = user?.email || "";
  const nameParts = fullName.trim().split(" ");
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || "";
  const initials = fullName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your account information.</p>
      </div>

      <Card className="overflow-hidden">
        <div className="h-32 bg-gradient-hero" />
        <CardContent className="-mt-12 pb-6">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
            <Avatar className="h-24 w-24 border-4 border-background shadow-elegant">
              <AvatarFallback className="bg-gradient-primary text-2xl text-primary-foreground">
                {initials || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="font-display text-2xl font-bold">{fullName}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {email}</span>
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Location</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge variant="secondary">Free Account</Badge>
                <Badge className="bg-success/15 text-success hover:bg-success/15">Active User</Badge>
              </div>
            </div>
            <Button variant="outline">Change Photo</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Resumes Uploaded"
          value={stats.resumesAnalyzed}
          delta={stats.resumesAnalyzed > 0 ? `${stats.resumesAnalyzed} total` : "0 uploaded"}
          icon={FileText}
        />
        <StatCard
          title="Average ATS Score"
          value={stats.resumesAnalyzed > 0 ? `${stats.avgAtsScore}%` : "N/A"}
          delta={stats.resumesAnalyzed > 0 ? "Overall average" : "No analyses"}
          icon={TrendingUp}
        />
        <StatCard
          title="Best Score"
          value={stats.resumesAnalyzed > 0 ? `${stats.bestJobScore}%` : "N/A"}
          delta={stats.bestJobMatch}
          icon={Award}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>First Name</Label><Input defaultValue={firstName} /></div>
              <div className="space-y-1.5"><Label>Last Name</Label><Input defaultValue={lastName} /></div>
            </div>
            <div className="space-y-1.5"><Label>Email</Label><Input type="email" defaultValue={email} disabled /></div>
            <div className="space-y-1.5"><Label>Location</Label><Input placeholder="City, Country" /></div>
            <div className="space-y-1.5"><Label>Bio</Label><Textarea rows={3} placeholder="Write a short summary about your professional background..." /></div>
            <Button onClick={() => toast.success("Profile updated")} className="bg-gradient-primary shadow-elegant">Save Changes</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Career Preferences</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5"><Label>Target Role</Label><Input placeholder="e.g. Senior Full-Stack Engineer" /></div>
            <div className="space-y-1.5"><Label>Years of Experience</Label><Input type="number" placeholder="e.g. 3" /></div>
            <div className="space-y-1.5"><Label>Preferred Industries</Label><Input placeholder="e.g. SaaS, Fintech, AI" /></div>
            <div className="space-y-1.5"><Label>Skills</Label><Textarea rows={3} placeholder="Enter your key technical skills (e.g. React, Python, SQL)..." /></div>
            <Button onClick={() => toast.success("Preferences saved")} className="bg-gradient-primary shadow-elegant">Save Preferences</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
