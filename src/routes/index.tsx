import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { consultants } from "@/lib/consultants";
import { rankConsultants } from "@/lib/matching";

const TITLE = "ESN Matcher — Trouvez le bon consultant pour chaque fiche de poste";
const DESCRIPTION =
  "Collez une fiche de poste et identifiez en un clic les consultants de votre ESN dont les compétences correspondent.";

export const Route = createFileRoute("/")({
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

function Index() {
  const [jobDescription, setJobDescription] = useState("");
  const [analyzedText, setAnalyzedText] = useState<string | null>(null);

  const matches = useMemo(
    () =>
      analyzedText === null
        ? consultants.map((consultant) => ({ consultant, matchedSkills: [] as string[] }))
        : rankConsultants(analyzedText, consultants),
    [analyzedText],
  );

  const analyzed = analyzedText !== null;
  const hasAnyMatch = matches.some((match) => match.matchedSkills.length > 0);
  const canAnalyze = jobDescription.trim().length > 0;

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
              {!analyzed && `${consultants.length} profils`}
              {analyzed && hasAnyMatch && "Classés par correspondance avec la fiche"}
              {analyzed &&
                !hasAnyMatch &&
                "Aucune compétence de nos consultants n'apparaît dans cette fiche"}
            </p>
          </div>

          <ol className="mt-5 overflow-hidden rounded-lg border bg-card shadow-card">
            {matches.map(({ consultant, matchedSkills }, index) => (
              <li
                key={consultant.id}
                data-testid="consultant"
                className="grid gap-4 border-b p-5 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8 sm:p-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    {analyzed && hasAnyMatch && (
                      <span className="text-sm tabular-nums text-muted-foreground">
                        {index + 1}.
                      </span>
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

                  {analyzed && hasAnyMatch && (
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
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
