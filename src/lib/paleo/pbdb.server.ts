import { aggregateGenera, type PbdbOccurrence } from "./pbdb";
import type { FossilResult } from "./types";

export async function fetchPbdbRecords(interval: string): Promise<FossilResult> {
  const url = `https://paleobiodb.org/data1.2/occs/list.json?interval=${encodeURIComponent(interval)}&limit=2000&show=class&idreso=genus`;
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) {
      console.error(`PBDB request failed [${res.status}]: ${await res.text()}`);
      return { records: [], sampled: 0, error: "The Paleobiology Database is unavailable right now." };
    }
    const json = (await res.json()) as { records?: PbdbOccurrence[] };
    const rows = json.records ?? [];
    return { records: aggregateGenera(rows), sampled: rows.length };
  } catch (e) {
    console.error("PBDB request error", e);
    return { records: [], sampled: 0, error: "The Paleobiology Database is unavailable right now." };
  }
}
