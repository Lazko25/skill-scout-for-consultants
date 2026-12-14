import type { Consultant } from "./consultants";

/** What the client imposes; a null criterion is not applied. */
export type StaffingCriteria = {
  /** Highest daily rate the client accepts, in euros. */
  maxDailyRate: number | null;
  /** Mission start date, as YYYY-MM-DD. */
  startDate: string | null;
};

export type Staffing = {
  /** Euros above the client's budget; 0 when within budget. */
  overBudgetBy: number;
  /** True when the consultant is still unavailable on the start date. */
  lateForStart: boolean;
  staffable: boolean;
};

export type ConsultantMatch = {
  consultant: Consultant;
  matchedSkills: string[];
  staffing: Staffing;
};

export const NO_CRITERIA: StaffingCriteria = { maxDailyRate: null, startDate: null };

/** A consultant is staffable when within budget and available on the start date at the latest. */
export function assessStaffing(consultant: Consultant, criteria: StaffingCriteria): Staffing {
  const overBudgetBy =
    criteria.maxDailyRate === null ? 0 : Math.max(0, consultant.dailyRate - criteria.maxDailyRate);
  const lateForStart =
    criteria.startDate !== null &&
    consultant.availableFrom !== null &&
    consultant.availableFrom > criteria.startDate;
  return { overBudgetBy, lateForStart, staffable: overBudgetBy === 0 && !lateForStart };
}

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

/**
 * Ranks staffable consultants first, then by number of skills found in the job
 * description, most first. Consultants over budget or late stay in the list, last.
 */
export function rankConsultants(
  jobDescription: string,
  list: Consultant[],
  criteria: StaffingCriteria = NO_CRITERIA,
): ConsultantMatch[] {
  return list
    .map((consultant, index) => ({
      index,
      consultant,
      matchedSkills: findMatchedSkills(jobDescription, consultant.skills),
      staffing: assessStaffing(consultant, criteria),
    }))
    .sort(
      (a, b) =>
        Number(b.staffing.staffable) - Number(a.staffing.staffable) ||
        b.matchedSkills.length - a.matchedSkills.length ||
        a.index - b.index,
    )
    .map(({ consultant, matchedSkills, staffing }) => ({ consultant, matchedSkills, staffing }));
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
