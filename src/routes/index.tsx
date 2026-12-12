import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { z } from "zod";
import { ExternalLink, Search, Thermometer, Trees, Sparkles, Skull } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dataSource } from "@/lib/paleo/source";
import type { Period, Species } from "@/lib/paleo/types";
import { SpeciesDialog } from "@/components/paleo/SpeciesDialog";

const periodsQuery = queryOptions({ queryKey: ["periods"], queryFn: () => dataSource.getPeriods() });
const speciesQuery = (periodId: string) =>
  queryOptions({ queryKey: ["species", periodId], queryFn: () => dataSource.getSpeciesByPeriod(periodId) });

const fossilsQuery = (period: Period) =>
  queryOptions({ queryKey: ["fossils", period.id], queryFn: () => dataSource.getFossilRecords(period), staleTime: 1000 * 60 * 60 });

const searchSchema = z.object({
  period: z.string().default("cambrian").catch("cambrian"),
  q: z.string().optional(),
  diet: z.string().optional(),
});

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ period: search.period }),
  loader: async ({ context, deps }) => {
    const periods = await context.queryClient.ensureQueryData(periodsQuery);
    await context.queryClient.ensureQueryData(speciesQuery(deps.period));
    const period = periods.find((p) => p.id === deps.period) ?? periods[0];
    if (period) await context.queryClient.ensureQueryData(fossilsQuery(period));
  },
  head: () => ({
    meta: [
      { title: "PaleoLife Explorer — Journey through prehistoric life" },
      { name: "description", content: "Slide through geological time from the Cambrian to the Cretaceous and discover the species that lived there." },
      { property: "og:title", content: "PaleoLife Explorer" },
      { property: "og:description", content: "Explore prehistoric periods and species from the Cambrian to the Cretaceous." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: periods } = useSuspenseQuery(periodsQuery);
  const idx = Math.max(0, periods.findIndex((p) => p.id === search.period));
  const period = periods[idx] ?? periods[0]!;
  const { data: species } = useSuspenseQuery(speciesQuery(period.id));
  const { data: fossils } = useSuspenseQuery(fossilsQuery(period));
  const [selected, setSelected] = useState<Species | null>(null);

  const q = (search.q ?? "").toLowerCase();
  const diets = useMemo(() => [...new Set(species.map((s) => s.diet))], [species]);
  const filtered = species.filter(
    (s) =>
      (!search.diet || s.diet === search.diet) &&
      [s.commonName, s.scientificName, s.group, s.habitat].some((f) => f.toLowerCase().includes(q)),
  );

  const setSearch = (patch: Partial<{ period: string; q: string; diet: string }>) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });

  const overview = [
    { icon: Thermometer, title: "Climate", body: <p>{period.climate}</p> },
    { icon: Trees, title: "Environment", body: <p>{period.environment}</p> },
    { icon: Sparkles, title: "Major evolutionary events", body: <ul className="list-disc space-y-1 pl-5">{period.evolutionaryEvents.map((e) => <li key={e}>{e}</li>)}</ul> },
    { icon: Skull, title: "Extinction events", body: <ul className="list-disc space-y-1 pl-5">{period.extinctionEvents.map((e) => <li key={e}>{e}</li>)}</ul> },
  ];

  return (
    <div className="min-h-screen">
      <header className="bg-(image:--gradient-hero) text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-glow">538 – 66 million years ago</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-6xl">PaleoLife Explorer</h1>
          <p className="mt-3 max-w-xl text-primary-foreground/80">Slide through deep time and meet the creatures that ruled Earth's ancient seas, swamps and forests.</p>
        </div>
      </header>

      <main className="mx-auto -mt-16 max-w-6xl space-y-8 px-4 pb-16 sm:px-6">
        <section aria-label="Geological timeline" className="rounded-2xl bg-card p-6 shadow-(--shadow-card)">
          <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{period.era} Era</p>
              <h2 className="truncate font-display text-3xl font-bold text-primary">{period.name} Period</h2>
            </div>
            <Badge variant="secondary" className="shrink-0 text-sm">{period.startMya}–{period.endMya} Mya</Badge>
          </div>
          <Slider
            aria-label="Geological period"
            min={0}
            max={periods.length - 1}
            step={1}
            value={[idx]}
            onValueChange={([v]) => { const p = periods[v ?? 0]; if (p) setSearch({ period: p.id }); }}
          />
          <div className="mt-4 grid grid-cols-3 gap-1 sm:grid-cols-9">
            {periods.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setSearch({ period: p.id })}
                className={`rounded-md px-1 py-1.5 text-xs font-medium transition-colors ${i === idx ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </section>

        <section aria-label="Period overview" className="grid gap-4 sm:grid-cols-2">
          {overview.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-2xl border bg-card p-5 shadow-(--shadow-card)">
              <div className="mb-3 flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-full bg-accent text-accent-foreground"><Icon className="size-4" /></span>
                <h3 className="font-display text-lg font-semibold">{title}</h3>
              </div>
              <div className="text-sm leading-relaxed text-card-foreground/90">{body}</div>
            </article>
          ))}
        </section>

        <section aria-label="Species" className="rounded-2xl border bg-card p-5 shadow-(--shadow-card) sm:p-6">
          <h2 className="font-display text-2xl font-bold">Species of the {period.name}</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search species"
                placeholder="Search by name, group or habitat…"
                className="pl-9"
                value={search.q ?? ""}
                onChange={(e) => setSearch({ q: e.target.value })}
              />
            </div>
            <Select value={search.diet ?? "all"} onValueChange={(v) => setSearch({ diet: v === "all" ? "" : v })}>
              <SelectTrigger className="sm:w-48" aria-label="Filter by diet"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All diets</SelectItem>
                {diets.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Group</TableHead>
                  <TableHead>Diet</TableHead>
                  <TableHead className="hidden md:table-cell">Size</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => (
                  <TableRow key={s.id} className="cursor-pointer" onClick={() => setSelected(s)}>
                    <TableCell>
                      <button className="text-left" onClick={() => setSelected(s)}>
                        <span className="block font-semibold">{s.commonName}</span>
                        <span className="block text-xs italic text-muted-foreground">{s.scientificName}</span>
                      </button>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{s.group}</TableCell>
                    <TableCell><Badge variant="secondary">{s.diet}</Badge></TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{s.size}</TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">No species match your search.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Data: {dataSource.name}</p>
        </section>

        <section aria-label="Fossil records" className="rounded-2xl border bg-card p-5 shadow-(--shadow-card) sm:p-6">
          <h2 className="font-display text-2xl font-bold">Fossil records from the {period.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Real fossil finds from the Paleobiology Database, grouped by genus and sorted by how often each was found.
          </p>
          {fossils.error ? (
            <p className="mt-4 rounded-lg bg-muted p-4 text-sm text-muted-foreground">{fossils.error} Please try again later.</p>
          ) : (
            <div className="mt-4 max-h-[28rem] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Genus</TableHead>
                    <TableHead className="hidden sm:table-cell">Phylum</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead className="hidden md:table-cell">Family</TableHead>
                    <TableHead className="text-right">Finds</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fossils.records
                    .filter((r) => [r.genus, r.phylum, r.class, r.family].some((f) => f.toLowerCase().includes(q)))
                    .map((r) => (
                      <TableRow key={r.genus}>
                        <TableCell>
                          <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold italic text-primary hover:underline">
                            {r.genus}<ExternalLink className="size-3" aria-hidden />
                          </a>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">{r.phylum}</TableCell>
                        <TableCell>{r.class}</TableCell>
                        <TableCell className="hidden text-muted-foreground md:table-cell">{r.family}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.occurrences}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            Source: <a className="underline" href="https://paleobiodb.org" target="_blank" rel="noreferrer">Paleobiology Database</a> — top {fossils.records.length} genera from a sample of {fossils.sampled.toLocaleString()} fossil occurrences.
          </p>
        </section>
      </main>
      <SpeciesDialog species={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
