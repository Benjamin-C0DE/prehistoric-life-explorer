import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fetchPbdbRecords } from "./pbdb.server";

export const getPbdbRecords = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ interval: z.string().min(1).max(40) }).parse(d))
  .handler(async ({ data }) => fetchPbdbRecords(data.interval));
