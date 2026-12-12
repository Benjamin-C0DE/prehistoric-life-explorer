import { describe, expect, it } from "vitest";
import { aggregateSpecies } from "@/lib/paleo/pbdb";

const period = { id: "jurassic", name: "Jurassic" };

describe("aggregateSpecies", () => {
  it("makes one entry per species, most frequently found first, skipping genus-only finds", () => {
    const out = aggregateSpecies(
      [
        { tna: "Buchia mosquensis", rnk: 3, jdt: "suspension feeder" },
        { tna: "Isognomon", rnk: 5 },
        { tna: "Nucula percrassa", rnk: 3 },
        { tna: "Buchia mosquensis", rnk: 3 },
      ],
      period,
    );
    expect(out.map((s) => [s.scientificName, s.occurrences])).toEqual([["Buchia mosquensis", 2], ["Nucula percrassa", 1]]);
    expect(out[0]?.diet).toBe("Suspension feeder");
  });
});
