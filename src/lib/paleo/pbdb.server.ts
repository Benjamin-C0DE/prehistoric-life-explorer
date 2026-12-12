import { aggregateSpecies, type PbdbOccurrence } from "./pbdb";
import type { Species } from "./types";

export async function fetchPbdbSpecies(period: { id: string; name: string }): Promise<{ species: Species[]; error?: string }> {
  const url = `https://paleobiodb.org/data1.2/occs/list.json?interval=${encodeURIComponent(period.name)}&limit=5000&show=class,ecospace&idreso=species`;
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) {
      console.error(`PBDB request failed [${res.status}]: ${await res.text()}`);
      return { species: [], error: "unavailable" };
    }
    const json = (await res.json()) as { records?: PbdbOccurrence[] };
    return { species: aggregateSpecies(json.records ?? [], period) };
  } catch (e) {
    console.error("PBDB request error", e);
    return { species: [], error: "unavailable" };
  }
}
