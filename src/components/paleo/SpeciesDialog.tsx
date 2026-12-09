import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { Species } from "@/lib/paleo/types";
import { speciesImage } from "@/lib/paleo/images";

export function SpeciesDialog({ species, onClose }: { species: Species | null; onClose: () => void }) {
  const img = species ? speciesImage(species.imageKey) : undefined;
  return (
    <Dialog open={species !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-0">
        {species && (
          <>
            {img && <img src={img} alt={`Illustration of ${species.commonName}`} className="aspect-[4/3] w-full rounded-t-lg object-cover" />}
            <div className="space-y-5 p-6">
              <DialogHeader>
                <DialogTitle className="font-display text-3xl">{species.commonName}</DialogTitle>
                <DialogDescription className="text-base italic">{species.scientificName}</DialogDescription>
              </DialogHeader>
              <div className="flex flex-wrap gap-2">
                <Badge>{species.diet}</Badge>
                <Badge variant="secondary">{species.group}</Badge>
              </div>
              <p className="leading-relaxed">{species.description}</p>
              <dl className="grid gap-3 sm:grid-cols-2">
                {[["Size", species.size], ["Diet", species.diet], ["Habitat", species.habitat]].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-muted p-3">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{k}</dt>
                    <dd className="mt-1 text-sm">{v}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <h3 className="mb-2 font-display text-lg">Classification</h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
                  {Object.entries(species.classification).map(([rank, val]) => (
                    <div key={rank}>
                      <dt className="text-xs capitalize text-muted-foreground">{rank}</dt>
                      <dd className="font-medium">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <h3 className="mb-2 font-display text-lg">Sources</h3>
                <ul className="space-y-1 text-sm">
                  {species.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">{s.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
