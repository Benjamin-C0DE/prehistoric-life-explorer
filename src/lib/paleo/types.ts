export interface Period {
  id: string;
  name: string;
  era: string;
  startMya: number;
  endMya: number;
  climate: string;
  environment: string;
  evolutionaryEvents: string[];
  extinctionEvents: string[];
}

export type Diet = "Carnivore" | "Herbivore" | "Omnivore" | "Filter feeder" | "Insectivore" | "Piscivore";

export interface Species {
  id: string;
  periodId: string;
  commonName: string;
  scientificName: string;
  classification: { kingdom: string; phylum: string; class: string; order?: string; family?: string };
  group: string;
  size: string;
  diet: Diet;
  habitat: string;
  description: string;
  imageKey: string;
  sources: { label: string; url: string }[];
}

/** Any external dataset (e.g. Paleobiology Database) plugs in by implementing this. */
export interface PaleoDataSource {
  name: string;
  getPeriods(): Promise<Period[]>;
  getSpeciesByPeriod(periodId: string): Promise<Species[]>;
  /** Real fossil occurrences for a period, grouped by genus. */
  getFossilRecords(period: Period): Promise<FossilResult>;
}

export interface FossilRecord {
  genus: string;
  phylum: string;
  class: string;
  family: string;
  occurrences: number;
  url: string;
}

export interface FossilResult {
  records: FossilRecord[];
  /** Number of PBDB occurrence rows the records were built from. */
  sampled: number;
  error?: string;
}
