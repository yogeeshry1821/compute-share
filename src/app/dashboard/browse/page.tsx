import { getAvailableListings } from "@/app/actions/listings";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function BrowsePage() {
  const result = await getAvailableListings();
  return (
    <div className="px-6 py-8">
      <div className="mb-6 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Browse compute</h1>
        <p className="mt-2 text-muted-foreground">Verified provider offers will appear here when secure rentals are available.</p>
      </div>
      {!result.listings ? (
        <p role="alert" className="text-sm text-destructive">{result.error ?? "Could not load listings."}</p>
      ) : result.listings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No verified rentals are available yet. Providers can prepare offer drafts, but booking remains disabled until a machine and guest isolation are verified.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {result.listings.map((listing) => (
            <Card key={listing.id} size="sm">
              <CardHeader><div className="flex items-start justify-between gap-3"><CardTitle>{listing.title}</CardTitle><Badge variant="outline">Available</Badge></div></CardHeader>
              <CardContent className="space-y-3 text-sm">
                {listing.description && <p className="whitespace-pre-wrap text-muted-foreground">{listing.description}</p>}
                <p>{listing.vcpuCores} vCPU · {listing.ramGb} GB RAM · {listing.diskGb} GB disk</p>
                <p className="text-muted-foreground">${(listing.hourlyRateCents / 100).toFixed(2)} per hour · {listing.machine.location || "Location not specified"}</p>
                <p className="text-xs text-muted-foreground">Reservation is not enabled yet.</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
