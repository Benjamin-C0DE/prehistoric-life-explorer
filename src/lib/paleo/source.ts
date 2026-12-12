import type { PaleoDataSource } from "./types";
import { periods, species } from "./local-data";
import { getPbdbSpecies } from "./pbdb.functions";

/** Curated, illustrated species only (no network). */
export const localSource: PaleoDataSource = {
  name: "PaleoLife curated dataset",
  getPeriods: async () => periods,
  getSpeciesByPeriod: async (periodId) => species.filter((s) => s.periodId === periodId),
};

/** Curated species first, then the most frequently recorded species from the Paleobiology Database. */
export const pbdbSource: PaleoDataSource = {
  name: "Paleobiology Database (paleobiodb.org) + PaleoLife curated entries",
  getPeriods: async () => periods,
  getSpeciesByPeriod: async (periodId) => {
    const curated = species.filter((s) => s.periodId === periodId);
    const period = periods.find((p) => p.id === periodId);
    if (!period) return curated;
    const { species: live } = await getPbdbSpecies({ data: { id: period.id, name: period.name } });
    const known = new Set(curated.map((s) => s.scientificName.toLowerCase()));
    return [...curated, ...live.filter((s) => !known.has(s.scientificName.toLowerCase()))];
  },
};

export const dataSource: PaleoDataSource = pbdbSource;
