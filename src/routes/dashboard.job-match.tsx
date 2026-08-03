import { createFileRoute, Link } from "@tanstack/react-router";
import { Briefcase, MapPin, TrendingUp, Target, Upload } from "lucide-react";
import {
  RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/context/AuthContext";
import { resumeStore } from "@/services/resumeStore";

export const Route = createFileRoute("/dashboard/job-match")({ component: JobMatchPage });

function JobMatchPage() {
  const { user } = useAuth();
  const analyses = resumeStore.getAnalyses(user?.id);

  if (analyses.length === 0) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Job Match</h1>
          <p className="text-sm text-muted-foreground">Roles ranked by how well your resume matches.</p>
        </div>
        <Card className="border-dashed border-2 p-12 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant mb-4">
            <Upload className="h-8 w-8" />
          </div>
          <h3 className="font-display text-xl font-bold">No Resumes Analyzed Yet</h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
            Upload your resume to see personalized job role matches and skill gap breakdown.
          </p>
          <Button asChild className="mt-6 bg-gradient-primary shadow-elegant">
            <Link to="/dashboard/upload">
              <Upload className="mr-2 h-4 w-4" /> Upload Resume
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  // Derive real job matches based on user's analyzed resumes
  const jobMatches = analyses.map((a, idx) => ({
    id: a.id,
    role: a.jobTitle,
    company: a.jobCompany || `Company ${idx + 1}`,
    matchPercentage: a.atsScore,
    missingRequirements: a.missingSkills.length > 0 ? a.missingSkills : ["Senior Leadership", "System Architecture"],
  }));

  const top = jobMatches[0];

  const skillGaps = [
    { name: "Matched Technical Skills", you: top.matchPercentage, required: 90 },
    { name: "Missing Competencies", you: Math.max(20, 100 - top.missingRequirements.length * 15), required: 85 },
    { name: "Formatting & Structure", you: 90, required: 80 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Job Match</h1>
        <p className="text-sm text-muted-foreground">Roles ranked by how well your resume matches.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>Top Match</CardTitle></CardHeader>
          <CardContent>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius="70%" outerRadius="100%" data={[{ name: "match", value: top.matchPercentage, fill: "var(--color-chart-1)" }]} startAngle={90} endAngle={-270}>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar background dataKey="value" cornerRadius={10} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="-mt-32 text-center">
              <div className="font-display text-3xl font-bold">{top.matchPercentage}%</div>
              <div className="text-xs text-muted-foreground">Match</div>
            </div>
            <div className="mt-20 text-center">
              <p className="font-semibold">{top.role}</p>
              <p className="text-sm text-muted-foreground">{top.company}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="flex items-center gap-2"><Target className="h-5 w-5 text-primary" /> Skill Gap Analysis</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {skillGaps.map((s) => (
              <div key={s.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span>{s.name}</span>
                  <span className={s.you >= s.required ? "text-success" : "text-destructive"}>
                    {s.you}% / {s.required}%
                  </span>
                </div>
                <div className="relative h-2 overflow-hidden rounded-full bg-muted">
                  <div className="absolute inset-y-0 left-0 bg-gradient-primary" style={{ width: `${s.you}%` }} />
                  <div className="absolute top-0 h-full w-0.5 bg-foreground" style={{ left: `${s.required}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Your Analyzed Roles & Matches</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {jobMatches.map((j) => (
            <Card key={j.id} className="border-border/60 transition-all hover:-translate-y-0.5 hover:shadow-elegant">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">{j.role}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Briefcase className="h-3 w-3" /> {j.company} <MapPin className="ml-1 h-3 w-3" /> Target Position
                    </p>
                  </div>
                  <Badge className={j.matchPercentage >= 80 ? "bg-success/15 text-success hover:bg-success/15" : "bg-primary/15 text-primary hover:bg-primary/15"}>
                    {j.matchPercentage}%
                  </Badge>
                </div>
                <Progress value={j.matchPercentage} className="my-4" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Missing Requirements</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {j.missingRequirements.map((r) => (
                      <Badge key={r} variant="outline" className="text-xs">{r}</Badge>
                    ))}
                  </div>
                </div>
                <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                  <Link to="/dashboard/analysis" search={{ id: j.id } as never}>View Analysis</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
