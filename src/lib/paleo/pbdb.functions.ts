import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fetchPbdbSpecies } from "./pbdb.server";

export const getPbdbSpecies = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().min(1).max(40), name: z.string().min(1).max(40) }).parse(d))
  .handler(async ({ data }) => fetchPbdbSpecies(data));
