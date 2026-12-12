import type { PaleoDataSource } from "./types";
import { periods, species } from "./local-data";
import { getPbdbRecords } from "./pbdb.functions";

export const localSource: PaleoDataSource = {
  name: "PaleoLife curated dataset",
  getPeriods: async () => periods,
  getSpeciesByPeriod: async (periodId) => species.filter((s) => s.periodId === periodId),
  // Fossil occurrences come live from the Paleobiology Database (paleobiodb.org/data1.2).
  getFossilRecords: (period) => getPbdbRecords({ data: { interval: period.name } }),
};

// Swap this for an adapter (e.g. PBDB at paleobiodb.org/data1.2) to use an external dataset.
export const dataSource: PaleoDataSource = localSource;
