import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { consultants } from "@/lib/consultants";
import {
  filterBySkills,
  listSkills,
  rankConsultants,
  sortByDailyRate,
  type ConsultantMatch,
} from "@/lib/matching";

const TITLE = "ESN Matcher — Trouvez le bon consultant pour chaque fiche de poste";
const DESCRIPTION =
  "Collez une fiche de poste et identifiez en un clic les consultants de votre ESN dont les compétences correspondent.";

const SORT_DEFAULT = "pertinence";
const SORT_ASC = "tjm-asc";
const SORT_DESC = "tjm-desc";

const searchSchema = z.object({
  tri: z.string().optional(),
  competences: z.string().array().optional(),
});

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const rateFormatter = new Intl.NumberFormat("fr-FR");
const allSkills = listSkills(consultants);

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [jobDescription, setJobDescription] = useState("");
  const [analyzedText, setAnalyzedText] = useState<string | null>(null);

  const sort = search.tri === SORT_ASC || search.tri === SORT_DESC ? search.tri : SORT_DEFAULT;
  const selectedSkills = useMemo(
    () => (search.competences ?? []).filter((skill) => allSkills.includes(skill)),
    [search.competences],
  );

  const updateSearch = (next: { tri: string; competences: string[] }) => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: {
        ...(next.tri !== SORT_DEFAULT ? { tri: next.tri } : {}),
        ...(next.competences.length > 0 ? { competences: next.competences } : {}),
      },
    });
  };

  const toggleSkill = (skill: string) => {
    updateSearch({
      tri: sort,
      competences: selectedSkills.includes(skill)
        ? selectedSkills.filter((s) => s !== skill)
        : [...selectedSkills, skill],
    });
  };

  const ranked = useMemo<ConsultantMatch[]>(
    () =>
      analyzedText === null
        ? consultants.map((consultant) => ({ consultant, matchedSkills: [] }))
        : rankConsultants(analyzedText, consultants),
    [analyzedText],
  );

  const analyzed = analyzedText !== null;
  const hasAnyMatch = ranked.some((match) => match.matchedSkills.length > 0);
  const canAnalyze = jobDescription.trim().length > 0;

  const visible = useMemo(() => {
    const filtered = filterBySkills(ranked, selectedSkills);
    if (sort === SORT_ASC) return sortByDailyRate(filtered, "asc");
    if (sort === SORT_DESC) return sortByDailyRate(filtered, "desc");
    return filtered;
  }, [ranked, selectedSkills, sort]);

  const showRank = analyzed && hasAnyMatch && sort === SORT_DEFAULT;
  const countLabel =
    visible.length === consultants.length
      ? `${consultants.length} profils`
      : `${visible.length} profil${visible.length > 1 ? "s" : ""} sur ${consultants.length}`;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-4xl items-baseline justify-between gap-4 px-6 py-5">
          <span className="font-display text-xl font-semibold tracking-tight text-foreground">
            ESN Matcher
          </span>
          <span className="hidden text-sm text-muted-foreground sm:block">Espace commercial</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
        <section aria-labelledby="fiche-titre">
          <h1
            id="fiche-titre"
            className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Quel consultant pour ce poste ?
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            Collez la fiche de poste de votre client. Les consultants sont classés selon les
            compétences retrouvées dans le texte.
          </p>

          <form
            className="mt-8 rounded-lg border bg-card p-5 shadow-card sm:p-6"
            onSubmit={(event) => {
              event.preventDefault();
              if (canAnalyze) setAnalyzedText(jobDescription);
            }}
          >
            <label htmlFor="fiche-de-poste" className="text-sm font-medium text-foreground">
              Fiche de poste
            </label>
            <Textarea
              id="fiche-de-poste"
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Ex. : Nous recherchons un développeur full-stack React / Node.js pour une mission de 6 mois…"
              className="mt-2 min-h-48 resize-y bg-background text-base leading-relaxed"
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button type="submit" size="lg" disabled={!canAnalyze}>
                Analyser
              </Button>
              {(analyzed || jobDescription.length > 0) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={() => {
                    setJobDescription("");
                    setAnalyzedText(null);
                  }}
                >
                  Effacer
                </Button>
              )}
            </div>
          </form>
        </section>

        <section aria-labelledby="consultants-titre" className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="consultants-titre"
              className="font-display text-2xl font-semibold tracking-tight text-foreground"
            >
              Consultants
            </h2>
            <p className="text-sm text-muted-foreground" role="status">
              {countLabel}
              {showRank && " · classés par correspondance avec la fiche"}
              {analyzed &&
                !hasAnyMatch &&
                " · aucune de leurs compétences n'apparaît dans cette fiche"}
            </p>
          </div>

          <div className="mt-5 rounded-lg border bg-card p-5 shadow-card sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <div className="flex items-center gap-3">
                <span id="tri-label" className="text-sm font-medium text-foreground">
                  Trier par
                </span>
                <Select
                  value={sort}
                  onValueChange={(value) =>
                    updateSearch({ tri: value, competences: selectedSkills })
                  }
                >
                  <SelectTrigger aria-labelledby="tri-label" className="w-48 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SORT_DEFAULT}>Pertinence</SelectItem>
                    <SelectItem value={SORT_ASC}>TJM croissant</SelectItem>
                    <SelectItem value={SORT_DESC}>TJM décroissant</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {selectedSkills.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => updateSearch({ tri: sort, competences: [] })}
                >
                  Réinitialiser le filtre
                </Button>
              )}
            </div>

            <fieldset className="mt-5 border-t pt-5">
              <legend className="float-left mb-3 w-full text-sm font-medium text-foreground">
                Filtrer par compétences
                <span className="font-normal text-muted-foreground">
                  {" "}
                  — les profils affichés possèdent toutes les compétences choisies
                </span>
              </legend>
              <div className="clear-both flex flex-wrap gap-2">
                {allSkills.map((skill) => {
                  const selected = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleSkill(skill)}
                      className={
                        selected
                          ? "cursor-pointer rounded-md border border-primary bg-primary px-2.5 py-1 text-sm font-medium text-primary-foreground outline-hidden transition-colors focus-visible:ring-3 focus-visible:ring-ring"
                          : "cursor-pointer rounded-md border border-input bg-background px-2.5 py-1 text-sm text-foreground outline-hidden transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring"
                      }
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {visible.length === 0 ? (
            <div className="mt-5 rounded-lg border bg-card p-8 text-center shadow-card">
              <p className="text-base font-medium text-foreground">
                Aucun consultant ne réunit toutes ces compétences.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Retirez une compétence pour élargir la recherche.
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => updateSearch({ tri: sort, competences: [] })}
              >
                Voir tous les consultants
              </Button>
            </div>
          ) : (
            <ol className="mt-5 overflow-hidden rounded-lg border bg-card shadow-card">
              {visible.map((match, index) => (
                <ConsultantRow
                  key={match.consultant.id}
                  match={match}
                  rank={showRank ? index + 1 : null}
                  showMatchCount={analyzed && hasAnyMatch}
                />
              ))}
            </ol>
          )}
        </section>
      </main>
    </div>
  );
}

function ConsultantRow({
  match: { consultant, matchedSkills },
  rank,
  showMatchCount,
}: {
  match: ConsultantMatch;
  rank: number | null;
  showMatchCount: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <li data-testid="consultant" className="border-b p-5 last:border-b-0 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {rank !== null && (
              <span className="text-sm tabular-nums text-muted-foreground">{rank}.</span>
            )}
            <h3 className="text-lg font-semibold text-foreground">{consultant.name}</h3>
            <span className="text-sm text-muted-foreground">{consultant.role}</span>
          </div>

          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Compétences">
            {consultant.skills.map((skill) => {
              const matched = matchedSkills.includes(skill);
              return (
                <li
                  key={skill}
                  className={
                    matched
                      ? "rounded-md bg-primary px-2.5 py-1 text-sm font-medium text-primary-foreground"
                      : "rounded-md bg-secondary px-2.5 py-1 text-sm text-secondary-foreground"
                  }
                >
                  {skill}
                  {matched && <span className="sr-only"> (demandée)</span>}
                </li>
              );
            })}
          </ul>

          {showMatchCount && (
            <p className="mt-3 text-sm text-muted-foreground">
              {matchedSkills.length === 0
                ? "Aucune compétence demandée"
                : `${matchedSkills.length} compétence${matchedSkills.length > 1 ? "s" : ""} sur ${consultant.skills.length} demandée${matchedSkills.length > 1 ? "s" : ""} dans la fiche`}
            </p>
          )}
        </div>

        <dl className="flex flex-wrap items-baseline gap-x-8 gap-y-2 sm:flex-col sm:items-end sm:gap-y-3 sm:text-right">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              TJM
            </dt>
            <dd className="text-lg font-semibold tabular-nums text-foreground">
              {rateFormatter.format(consultant.dailyRate)} €
              <span className="text-sm font-normal text-muted-foreground"> HT / jour</span>
            </dd>
          </div>
          <div>
            <dt className="sr-only">Disponibilité</dt>
            <dd
              className={
                consultant.availableNow
                  ? "inline-flex items-center gap-2 text-sm font-medium text-success"
                  : "inline-flex items-center gap-2 text-sm text-muted-foreground"
              }
            >
              <span
                aria-hidden="true"
                className={
                  consultant.availableNow
                    ? "size-2 shrink-0 rounded-full bg-success"
                    : "size-2 shrink-0 rounded-full bg-border-strong"
                }
              />
              {consultant.availability}
            </dd>
          </div>
        </dl>
      </div>

      <Collapsible open={open} onOpenChange={setOpen} className="mt-4">
        <CollapsibleTrigger className="-ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1 py-0.5 text-sm font-medium text-primary outline-hidden hover:underline focus-visible:ring-3 focus-visible:ring-ring">
          <ChevronDown
            aria-hidden="true"
            className={
              open ? "size-4 rotate-180 transition-transform" : "size-4 transition-transform"
            }
          />
          {open ? "Masquer les missions" : "Voir les 3 dernières missions"}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ol
            className="mt-3 rounded-md bg-secondary"
            aria-label={`Dernières missions de ${consultant.name}`}
          >
            {consultant.missions.map((mission) => (
              <li
                key={`${mission.client}-${mission.period}`}
                data-testid="mission"
                className="grid gap-1 border-b border-background p-4 last:border-b-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
              >
                <p className="text-sm tabular-nums text-muted-foreground">{mission.period}</p>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {mission.role}
                    <span className="font-normal text-muted-foreground"> · {mission.client}</span>
                  </p>
                  <p className="mt-1 text-sm text-secondary-foreground">{mission.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}
