"use client";

import { useState } from "react";
import Link from "next/link";
import { createOffer, deleteOffer, getProviderOffers, updateOffer } from "@/app/actions/listings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Offer = {
  id: string;
  title: string;
  description: string | null;
  vcpuCores: number;
  ramGb: number;
  diskGb: number;
  hourlyRateCents: number;
  allowInternet: boolean;
  status: string;
};

type Machine = {
  id: string;
  name: string;
  cpuCores: number;
  ramGb: number;
  listing: Offer | null;
};

const inputClass = "mt-2 w-full rounded-none border border-input bg-background px-4 py-3 text-sm";

export function OffersPanel({ initialMachines }: { initialMachines: Machine[] }) {
  const [machines, setMachines] = useState(initialMachines);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function reload() {
    const result = await getProviderOffers();
    if (result.machines) setMachines(result.machines);
    else setError(result.error ?? "Could not refresh offers.");
  }

  async function save(event: React.FormEvent<HTMLFormElement>, machine: Machine) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setBusyId(machine.id);
    setError(null);
    setMessage(null);
    try {
      const result = machine.listing
        ? await updateOffer(machine.listing.id, formData)
        : await createOffer(machine.id, formData);
      if (result.error) { setError(result.error); return; }
      await reload();
      setMessage(`Draft saved for ${machine.name}. It is not bookable yet.`);
    } catch {
      setError("Could not save the offer draft. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(machine: Machine) {
    if (!machine.listing || !window.confirm(`Delete the offer draft for ${machine.name}?`)) return;
    setBusyId(machine.id);
    setError(null);
    setMessage(null);
    try {
      const result = await deleteOffer(machine.listing.id);
      if (result.error) { setError(result.error); return; }
      await reload();
      setMessage(`Draft removed for ${machine.name}.`);
    } catch {
      setError("Could not delete the offer draft. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="px-6 py-8">
      <div className="mb-6 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">My offers</h1>
        <p className="mt-2 text-muted-foreground">Set the resources you may share. Drafts cannot be rented until the provider agent verifies an isolated guest environment.</p>
      </div>
      {error && <p role="alert" className="mb-6 border border-destructive/40 p-3 text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="mb-6 border border-border p-3 text-sm">{message}</p>}
      {machines.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          Add a machine before preparing an offer. <Link href="/dashboard/machines" className="text-primary underline">Go to Machines</Link>.
        </div>
      ) : (
        <div className="space-y-6">
          {machines.map((machine) => (
            <Card key={machine.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div><CardTitle>{machine.name}</CardTitle><p className="mt-1 text-xs text-muted-foreground">Entered capacity: {machine.cpuCores} CPU cores, {machine.ramGb} GB RAM. Agent verification is still required.</p></div>
                  <Badge variant="outline">{machine.listing?.status ?? "No draft"}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                {machine.listing && machine.listing.status !== "draft" ? (
                  <p className="text-sm text-muted-foreground">This offer is managed by the rental lifecycle and cannot be edited here.</p>
                ) : (
                  <form key={machine.listing?.id ?? "new"} onSubmit={(event) => save(event, machine)} className="space-y-5">
                    <div>
                      <label htmlFor={`title-${machine.id}`} className="text-sm font-medium">Listing title</label>
                      <input id={`title-${machine.id}`} name="title" required maxLength={120} defaultValue={machine.listing?.title ?? ""} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor={`description-${machine.id}`} className="text-sm font-medium">Description</label>
                      <textarea id={`description-${machine.id}`} name="description" rows={3} maxLength={2000} defaultValue={machine.listing?.description ?? ""} className={inputClass} />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div><label htmlFor={`cpu-${machine.id}`} className="text-sm font-medium">Shared vCPU</label><input id={`cpu-${machine.id}`} name="vcpuCores" type="number" min={1} max={machine.cpuCores} required defaultValue={machine.listing?.vcpuCores ?? 1} className={inputClass} /></div>
                      <div><label htmlFor={`ram-${machine.id}`} className="text-sm font-medium">Shared RAM (GB)</label><input id={`ram-${machine.id}`} name="ramGb" type="number" min={1} max={machine.ramGb} required defaultValue={machine.listing?.ramGb ?? 1} className={inputClass} /></div>
                      <div><label htmlFor={`disk-${machine.id}`} className="text-sm font-medium">Shared disk (GB)</label><input id={`disk-${machine.id}`} name="diskGb" type="number" min={1} max={4096} required defaultValue={machine.listing?.diskGb ?? 20} className={inputClass} /></div>
                    </div>
                    <div>
                      <label htmlFor={`rate-${machine.id}`} className="text-sm font-medium">Indicative hourly rate (USD)</label>
                      <input id={`rate-${machine.id}`} name="hourlyRate" type="number" min="0.01" max="9999999" step="0.01" required defaultValue={machine.listing ? (machine.listing.hourlyRateCents / 100).toFixed(2) : "1.00"} className={inputClass} />
                      <p className="mt-1 text-xs text-muted-foreground">No payments or bookings are enabled yet.</p>
                    </div>
                    <label className="flex items-start gap-2 text-sm"><input name="allowInternet" type="checkbox" defaultChecked={machine.listing?.allowInternet ?? false} className="mt-1" /><span>Request internet access for the guest. Host LAN access remains blocked; this setting is not active until guest isolation is implemented.</span></label>
                    <div className="flex gap-3">
                      <Button type="submit" disabled={busyId !== null}>{busyId === machine.id ? "Saving..." : "Save draft"}</Button>
                      {machine.listing && <Button type="button" variant="destructive" disabled={busyId !== null} onClick={() => remove(machine)}>Delete draft</Button>}
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
