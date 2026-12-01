import { getProviderOffers } from "@/app/actions/listings";
import { OffersPanel } from "@/components/dashboard/offers-panel";

export default async function OffersPage() {
  const result = await getProviderOffers();
  if (!result.machines) return <p className="p-8 text-sm text-destructive">{result.error ?? "Could not load offers."}</p>;
  return <OffersPanel initialMachines={result.machines} />;
}
