import { describe, expect, it } from "vitest";
import { consultants } from "../lib/consultants";
import {
  filterBySkills,
  findMatchedSkills,
  rankConsultants,
  sortByDailyRate,
} from "../lib/matching";

describe("rankConsultants", () => {
  it("puts the consultant with the most skills found in the job description first", () => {
    const ranked = rankConsultants(
      "Nous recherchons un data engineer : Python, Spark et Airflow sur Azure.",
      consultants,
    );
    expect(ranked[0]?.consultant.name).toBe("Sophie Lefèvre");
    expect(ranked[0]?.matchedSkills).toEqual(["Python", "Spark", "Airflow", "Azure"]);
    expect(ranked[1]?.consultant.name).toBe("Mehdi Benali");
    expect(ranked).toHaveLength(5);
  });

  it("keeps the original order when nothing matches", () => {
    const ranked = rankConsultants("Poste de comptable à Lyon", consultants);
    expect(ranked.map((m) => m.consultant.id)).toEqual(consultants.map((c) => c.id));
    expect(ranked.every((m) => m.matchedSkills.length === 0)).toBe(true);
  });
});

describe("findMatchedSkills", () => {
  it("matches whole words only, ignoring case and accents", () => {
    expect(findMatchedSkills("Développeur JAVASCRIPT confirmé", ["Java"])).toEqual([]);
    expect(findMatchedSkills("expert java/kafka", ["Java", "Kafka"])).toEqual(["Java", "Kafka"]);
  });

  it("recognises common alternative spellings", () => {
    expect(
      findMatchedSkills("NodeJS, Postgres et k8s", ["Node.js", "PostgreSQL", "Kubernetes"]),
    ).toEqual(["Node.js", "PostgreSQL", "Kubernetes"]);
  });

  it("recognises « js » as JavaScript without matching it inside other words", () => {
    expect(findMatchedSkills("Développeur JS confirmé", ["JavaScript"])).toEqual(["JavaScript"]);
    expect(findMatchedSkills("Expert NodeJS et json", ["JavaScript"])).toEqual([]);
  });
});

describe("sortByDailyRate", () => {
  const all = consultants.map((consultant) => ({ consultant, matchedSkills: [] }));

  it("orders from the lowest to the highest daily rate", () => {
    expect(sortByDailyRate(all, "asc").map((m) => m.consultant.dailyRate)).toEqual([
      580, 600, 620, 650, 700,
    ]);
  });

  it("orders from the highest to the lowest daily rate", () => {
    expect(sortByDailyRate(all, "desc").map((m) => m.consultant.dailyRate)).toEqual([
      700, 650, 620, 600, 580,
    ]);
  });
});

describe("filterBySkills", () => {
  const all = consultants.map((consultant) => ({ consultant, matchedSkills: [] }));
  const names = (skills: string[]) => filterBySkills(all, skills).map((m) => m.consultant.name);

  it("keeps everyone when no skill is selected", () => {
    expect(names([])).toHaveLength(5);
  });

  it("keeps only consultants who have every selected skill", () => {
    expect(names(["Python"])).toEqual(["Mehdi Benali", "Sophie Lefèvre"]);
    expect(names(["Python", "AWS"])).toEqual(["Mehdi Benali"]);
    expect(names(["React", "Java"])).toEqual([]);
  });
});

describe("consultant missions", () => {
  it("gives each consultant exactly 3 missions", () => {
    expect(consultants.every((c) => c.missions.length === 3)).toBe(true);
  });
});
