import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, FileText, X, Loader2, Sparkles, Server } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { resumeStore, analyzeResumeWithJD } from "@/services/resumeStore";
import { javaApi } from "@/services/api";

export const Route = createFileRoute("/dashboard/upload")({ component: UploadPage });

function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileText, setFileText] = useState<string>("");
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [jd, setJd] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleFile = (f: File | null) => {
    if (!f) return;
    if (!["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"].includes(f.type) && !f.name.endsWith(".pdf") && !f.name.endsWith(".docx") && !f.name.endsWith(".txt")) {
      toast.error("Please upload a PDF, DOCX, or TXT file");
      return;
    }
    if (f.size > 10 * 1024 * 1024) { toast.error("File must be under 10MB"); return; }
    setFile(f);
    setProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      setFileText(typeof e.target?.result === "string" ? e.target.result : f.name);
    };
    reader.readAsText(f);

    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(id); return 100; }
        return p + 20;
      });
    }, 60);
    toast.success("Resume uploaded");
  };

  const analyze = async () => {
    if (!file) { toast.error("Upload a resume first"); return; }
    if (jd.trim().length < 30) { toast.error("Paste a job description (at least 30 characters)"); return; }
    setAnalyzing(true);

    try {
      let analysisData;

      if (javaApi.isConfigured()) {
        toast.info("Analyzing with Java Spring Boot API...");
        analysisData = await javaApi.analyzeResume(file, jd);
      } else {
        await new Promise((r) => setTimeout(r, 1000));
        analysisData = analyzeResumeWithJD(file, fileText, jd);
      }

      const createdItem = resumeStore.addAnalysis(user?.id, analysisData);

      setAnalyzing(false);
      toast.success("Resume Analysis Complete!");
      navigate({ to: "/dashboard/analysis", search: { id: createdItem.id } as never });
    } catch (err: any) {
      setAnalyzing(false);
      toast.error(err.message || "Failed to analyze resume.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Analyze your resume</h1>
          <p className="text-sm text-muted-foreground">Upload a resume and paste the job description to get your real ATS score.</p>
        </div>
        {javaApi.isConfigured() && (
          <Badge className="bg-primary/15 text-primary gap-1.5 py-1 px-3">
            <Server className="h-3.5 w-3.5" /> Java Spring Boot API Active
          </Badge>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Resume File</CardTitle></CardHeader>
          <CardContent>
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files?.[0] ?? null); }}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all",
                drag ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/60 hover:bg-accent/50",
              )}
            >
              <input ref={inputRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant animate-float">
                <Upload className="h-6 w-6" />
              </div>
              <p className="font-medium">Drop your resume here</p>
              <p className="mt-1 text-sm text-muted-foreground">PDF, DOCX, or TXT up to 10MB</p>
              <Button type="button" variant="outline" className="mt-4">Browse files</Button>
            </div>

            {file && (
              <Card className="mt-4 border-border/60 animate-scale-in">
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><FileText className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{file.name}</p>
                      <button onClick={() => { setFile(null); setProgress(0); setFileText(""); }} aria-label="Remove">
                        <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                    {progress < 100 ? (
                      <Progress value={progress} className="mt-2" />
                    ) : (
                      <p className="mt-1 text-xs font-medium text-success">Upload complete</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Job Description</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job description here. Include responsibilities, required skills, and qualifications for the most accurate analysis."
              className="min-h-[280px] resize-none"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{jd.length} characters</span>
              <span>Tip: longer JDs give better matches</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { setFile(null); setJd(""); setProgress(0); toast.info("Cleared"); }}>
                Clear
              </Button>
              <Button onClick={analyze} disabled={analyzing} className="flex-1 bg-gradient-primary shadow-elegant">
                {analyzing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing…</> : <><Sparkles className="mr-2 h-4 w-4" /> Analyze Resume</>}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
