import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FileText, TrendingUp, Briefcase, Sparkles, ArrowUpRight, Upload,
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, Cell, Legend, BarChart, Bar,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/StatCard";
import { useAuth } from "@/context/AuthContext";
import { resumeStore } from "@/services/resumeStore";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(() => resumeStore.getDashboardStats(user?.id));

  useEffect(() => {
    setStats(resumeStore.getDashboardStats(user?.id));
  }, [user?.id]);

  const userName = user?.user_metadata?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "User";

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Welcome back, {userName} 👋</h1>
          <p className="text-sm text-muted-foreground">Here's how your resume performance is trending.</p>
        </div>
        <Button asChild className="bg-gradient-primary shadow-elegant">
          <Link to="/dashboard/upload">
            <Sparkles className="mr-2 h-4 w-4" />New Analysis
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Resumes Analyzed"
          value={stats.resumesAnalyzed}
          delta={stats.resumesAnalyzed > 0 ? `${stats.resumesAnalyzed} total uploaded` : "0 uploaded"}
          icon={FileText}
        />
        <StatCard
          title="Average ATS Score"
          value={stats.resumesAnalyzed > 0 ? `${stats.avgAtsScore}%` : "N/A"}
          delta={stats.resumesAnalyzed > 0 ? "Overall average" : "Upload to calculate"}
          icon={TrendingUp}
        />
        <StatCard
          title="Best Job Match"
          value={stats.resumesAnalyzed > 0 ? `${stats.bestJobScore}%` : "N/A"}
          delta={stats.bestJobMatch}
          icon={Briefcase}
        />
        <StatCard
          title="Improvement Rate"
          value={stats.resumesAnalyzed > 1 ? `${stats.improvementRate > 0 ? "+" : ""}${stats.improvementRate}%` : "0%"}
          delta={stats.resumesAnalyzed > 1 ? "Since first resume" : "Analyzed 1 resume"}
          icon={Sparkles}
        />
      </div>

      {stats.resumesAnalyzed === 0 ? (
        <Card className="border-dashed border-2 p-12 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant mb-4">
            <Upload className="h-8 w-8" />
          </div>
          <h3 className="font-display text-xl font-bold">No Resumes Analyzed Yet</h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
            Upload your resume and paste a target job description to get your real ATS compatibility score, keyword matching, and AI suggestions.
          </p>
          <Button asChild className="mt-6 bg-gradient-primary shadow-elegant">
            <Link to="/dashboard/upload">
              <Upload className="mr-2 h-4 w-4" /> Analyze Your First Resume
            </Link>
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>ATS Score Trend</CardTitle>
                <Badge variant="secondary">Recent Analyses</Badge>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.atsScoreTrend}>
                    <defs>
                      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} domain={[0, 100]} />
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Area type="monotone" dataKey="score" stroke="var(--color-chart-1)" strokeWidth={2.5} fill="url(#g1)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Skill Match Breakdown</CardTitle></CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.skillMatchBreakdown} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3}>
                      {stats.skillMatchBreakdown.map((s, i) => <Cell key={i} fill={s.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Analyses</CardTitle>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/dashboard/history">View all <ArrowUpRight className="ml-1 h-3.5 w-3.5" /></Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats.recentAnalyses.slice(0, 4).map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border border-border/60 p-3 transition-colors hover:bg-accent">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg bg-gradient-primary text-primary-foreground">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{r.fileName}</p>
                        <p className="truncate text-xs text-muted-foreground">{r.jobTitle} · {new Date(r.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Badge className={r.atsScore >= 80 ? "bg-success/15 text-success hover:bg-success/15" : r.atsScore >= 60 ? "bg-warning/15 text-warning-foreground hover:bg-warning/15" : "bg-destructive/15 text-destructive hover:bg-destructive/15"}>
                      {r.atsScore}%
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Resume Quality</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {stats.resumeQuality.map((q) => (
                  <div key={q.metric} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{q.metric}</span>
                      <span className="font-semibold">{q.score}%</span>
                    </div>
                    <Progress value={q.score} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Quality Metrics Breakdown</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.resumeQuality}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="metric" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Bar dataKey="score" fill="var(--color-chart-1)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
