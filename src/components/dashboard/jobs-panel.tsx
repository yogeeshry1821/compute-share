"use client";

import { useCallback, useEffect, useState } from "react";
import { PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { createJob, deleteJob, getJobs, updateJob } from "@/app/actions/jobs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

type Job = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
};

const inputClass = "mt-2 w-full rounded-none border border-input bg-background px-4 py-3 text-sm";

export function JobsPanel() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const result = await getJobs();
    if (result.jobs) setJobs(result.jobs);
    else setError(result.error ?? "Could not load jobs.");
  }, []);

  useEffect(() => {
    let active = true;
    getJobs()
      .then((result) => {
        if (!active) return;
        if (result.jobs) setJobs(result.jobs);
        else setError(result.error ?? "Could not load jobs.");
      })
      .catch(() => { if (active) setError("Could not load jobs."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const data = new FormData(event.currentTarget);
      const result = editing ? await updateJob(editing.id, data) : await createJob(data);
      if (result.error) { setError(result.error); return; }
      setEditing(null);
      setFormOpen(false);
      await reload();
    } catch {
      setError("Could not save the job. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this draft job?")) return;
    setBusy(true);
    setError(null);
    try {
      const result = await deleteJob(id);
      if (result.error) { setError(result.error); return; }
      await reload();
    } catch {
      setError("Could not delete the job. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-6 py-8">
      <div className="mb-6 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
        <p className="mt-2 text-muted-foreground">Save training job drafts. Scheduling and execution will come later.</p>
      </div>
      <div className="mb-6 flex justify-end border-b border-border pb-6">
        <Button size="sm" onClick={() => { setEditing(null); setFormOpen(true); setError(null); }}>
          <Plus className="mr-2 size-4" /> New Job
        </Button>
      </div>

      {error && <p role="alert" className="mb-6 border border-destructive/40 p-3 text-sm text-destructive">{error}</p>}

      {formOpen && (
        <Card className="mb-8">
          <CardHeader><CardTitle>{editing ? "Edit job draft" : "New job draft"}</CardTitle></CardHeader>
          <CardContent>
            <form key={editing?.id ?? "new"} onSubmit={submit} className="space-y-5">
              <div>
                <label htmlFor="job-title" className="text-sm font-medium">Title</label>
                <input id="job-title" name="title" required maxLength={120} defaultValue={editing?.title ?? ""} className={inputClass} />
              </div>
              <div>
                <label htmlFor="job-description" className="text-sm font-medium">Description</label>
                <textarea id="job-description" name="description" rows={4} maxLength={2000} defaultValue={editing?.description ?? ""} className={inputClass} />
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Create draft"}</Button>
                <Button type="button" variant="outline" disabled={busy} onClick={() => { setFormOpen(false); setEditing(null); }}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No job drafts yet. Create one to describe the training work you want to run later.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Card key={job.id} size="sm">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle>{job.title}</CardTitle>
                  <Badge variant="outline">{job.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">{job.description || "No description"}</p>
                <p className="mt-4 text-xs text-muted-foreground">Created {new Date(job.createdAt).toLocaleDateString()}</p>
              </CardContent>
              <CardFooter className="flex gap-2 border-t">
                <Button variant="outline" size="sm" disabled={busy} onClick={() => { setEditing(job); setFormOpen(true); setError(null); }}>
                  <PencilSimple className="mr-2 size-4" /> Edit
                </Button>
                <Button variant="destructive" size="sm" disabled={busy} onClick={() => remove(job.id)}>
                  <Trash className="mr-2 size-4" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
