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

/** Free text: curated entries use simple labels, PBDB entries use its ecospace diet terms. */
export type Diet = string;

export interface Species {
  id: string;
  periodId: string;
  commonName: string;
  scientificName: string;
  classification: { kingdom?: string; phylum: string; class: string; order?: string; family?: string };
  group: string;
  size: string;
  diet: Diet;
  habitat: string;
  description: string;
  imageKey: string;
  sources: { label: string; url: string }[];
  /** Number of fossil occurrences in the Paleobiology Database sample, when known. */
  occurrences?: number;
}

/** Any external dataset (e.g. Paleobiology Database) plugs in by implementing this. */
export interface PaleoDataSource {
  name: string;
  getPeriods(): Promise<Period[]>;
  getSpeciesByPeriod(periodId: string): Promise<Species[]>;
}

