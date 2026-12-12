import type { FossilRecord } from "./types";

/** Raw occurrence row from PBDB data1.2 compact JSON (occs/list, show=class). */
export interface PbdbOccurrence {
  tna?: string; gnl?: string; phl?: string; cll?: string; fml?: string;
}

/** Groups occurrences by genus and sorts by how often each genus was found. */
export function aggregateGenera(rows: PbdbOccurrence[], max = 100): FossilRecord[] {
  const byGenus = new Map<string, FossilRecord>();
  for (const r of rows) {
    const genus = r.gnl ?? r.tna?.split(" ")[0];
    if (!genus) continue;
    const existing = byGenus.get(genus);
    if (existing) { existing.occurrences += 1; continue; }
    byGenus.set(genus, {
      genus,
      phylum: r.phl ?? "Unknown",
      class: r.cll ?? "Unknown",
      family: r.fml ?? "Unknown",
      occurrences: 1,
      url: `https://paleobiodb.org/classic/checkTaxonInfo?taxon_name=${encodeURIComponent(genus)}`,
    });
  }
  return [...byGenus.values()].sort((a, b) => b.occurrences - a.occurrences || a.genus.localeCompare(b.genus)).slice(0, max);
}
