import type { PaleoDataSource } from "./types";
import { periods, species } from "./local-data";

export const localSource: PaleoDataSource = {
  name: "PaleoLife curated dataset",
  getPeriods: async () => periods,
  getSpeciesByPeriod: async (periodId) => species.filter((s) => s.periodId === periodId),
};

// Swap this for an adapter (e.g. PBDB at paleobiodb.org/data1.2) to use an external dataset.
export const dataSource: PaleoDataSource = localSource;
