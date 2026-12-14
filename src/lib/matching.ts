import type { Consultant } from "./consultants";

export type ConsultantMatch = {
  consultant: Consultant;
  matchedSkills: string[];
};

/** Other spellings a job description may use for a skill. */
const ALIASES: Record<string, string[]> = {
  "node.js": ["nodejs", "node"],
  postgresql: ["postgres"],
  kubernetes: ["k8s"],
  "ci/cd": ["cicd", "ci cd", "ci-cd"],
  "spring boot": ["springboot", "spring"],
  "product owner": ["po"],
  typescript: ["ts"],
  javascript: ["js"],
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** True when the term appears as a whole word, so "Java" does not match "JavaScript". */
function containsTerm(haystack: string, term: string): boolean {
  return new RegExp(`(?<![a-z0-9])${escapeRegExp(term)}(?![a-z0-9])`).test(haystack);
}

export function findMatchedSkills(jobDescription: string, skills: string[]): string[] {
  const haystack = normalize(jobDescription);
  return skills.filter((skill) => {
    const key = normalize(skill);
    const terms = [key, ...(ALIASES[key] ?? [])];
    return terms.some((term) => containsTerm(haystack, term));
  });
}

/** Ranks consultants by number of skills found in the job description, most first. */
export function rankConsultants(jobDescription: string, list: Consultant[]): ConsultantMatch[] {
  return list
    .map((consultant, index) => ({
      index,
      consultant,
      matchedSkills: findMatchedSkills(jobDescription, consultant.skills),
    }))
    .sort((a, b) => b.matchedSkills.length - a.matchedSkills.length || a.index - b.index)
    .map(({ consultant, matchedSkills }) => ({ consultant, matchedSkills }));
}

export type RateSort = "asc" | "desc";

/** Orders by daily rate; equal rates keep their current order. */
export function sortByDailyRate(
  matches: ConsultantMatch[],
  direction: RateSort,
): ConsultantMatch[] {
  const sign = direction === "asc" ? 1 : -1;
  return matches
    .map((match, index) => ({ match, index }))
    .sort(
      (a, b) =>
        sign * (a.match.consultant.dailyRate - b.match.consultant.dailyRate) || a.index - b.index,
    )
    .map(({ match }) => match);
}

/** Keeps consultants who have every selected skill; no selection keeps everyone. */
export function filterBySkills(matches: ConsultantMatch[], selected: string[]): ConsultantMatch[] {
  if (selected.length === 0) return matches;
  return matches.filter(({ consultant }) =>
    selected.every((skill) => consultant.skills.includes(skill)),
  );
}

/** Every distinct skill across the list, in alphabetical order. */
export function listSkills(list: Consultant[]): string[] {
  return [...new Set(list.flatMap((consultant) => consultant.skills))].sort((a, b) =>
    a.localeCompare(b, "fr"),
  );
}
