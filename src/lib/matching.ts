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
