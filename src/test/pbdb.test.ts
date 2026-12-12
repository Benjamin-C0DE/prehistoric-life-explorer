import { describe, expect, it } from "vitest";
import { aggregateGenera } from "@/lib/paleo/pbdb";

describe("aggregateGenera", () => {
  it("groups occurrences by genus and sorts by count", () => {
    const out = aggregateGenera([
      { gnl: "Buchia", phl: "Mollusca" }, { tna: "Isognomon sp." }, { gnl: "Buchia" },
    ]);
    expect(out.map((r) => [r.genus, r.occurrences])).toEqual([["Buchia", 2], ["Isognomon", 1]]);
  });
});
