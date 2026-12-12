import type { Species } from "./types";

/** Raw occurrence row from PBDB data1.2 compact JSON (occs/list, show=class,ecospace). */
export interface PbdbOccurrence {
  tna?: string; rnk?: number; phl?: string; cll?: string; odl?: string; fml?: string;
  jdt?: string; jev?: string; jlh?: string;
}

const clean = (v?: string) => (v && !v.startsWith("NO_") ? v : undefined);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Turns PBDB occurrences into one catalogue entry per species, most frequently found first. */
export function aggregateSpecies(rows: PbdbOccurrence[], period: { id: string; name: string }, max = 150): Species[] {
  const counts = new Map<string, { row: PbdbOccurrence; n: number }>();
  for (const r of rows) {
    const name = r.tna?.trim();
    if (!name || r.rnk !== 3 || name.split(" ").length < 2) continue;
    const e = counts.get(name);
    if (e) e.n += 1; else counts.set(name, { row: r, n: 1 });
  }
  return [...counts.entries()]
    .sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]))
    .slice(0, max)
    .map(([name, { row, n }]) => {
      const cls = clean(row.cll), order = clean(row.odl), family = clean(row.fml);
      const env = row.jev?.split(",").map((s) => s.trim()).join(", ");
      const habitat = [row.jlh, env].filter(Boolean).join(" · ") || "Not recorded";
      return {
        id: `pbdb-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        periodId: period.id,
        commonName: name,
        scientificName: name,
        classification: {
          phylum: clean(row.phl) ?? "Unknown",
          class: cls ?? "Unknown",
          ...(order ? { order } : {}),
          ...(family ? { family } : {}),
        },
        group: cls ?? clean(row.phl) ?? "Unknown",
        size: "Not recorded",
        diet: row.jdt ? cap(row.jdt.replace(/"/g, "")) : "Unknown",
        habitat: cap(habitat),
        description: `${name} is known from ${n} fossil occurrence${n === 1 ? "" : "s"} of ${period.name} age in the Paleobiology Database.`,
        imageKey: "",
        occurrences: n,
        sources: [{ label: "Paleobiology Database", url: `https://paleobiodb.org/classic/checkTaxonInfo?taxon_name=${encodeURIComponent(name)}` }],
      };
    });
}
