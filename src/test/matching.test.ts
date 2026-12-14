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

describe("rankConsultants with client budget and start date", () => {
  const names = (text: string, maxDailyRate: number | null, startDate: string | null) =>
    rankConsultants(text, consultants, { maxDailyRate, startDate }).map((m) => m.consultant.name);

  it("puts consultants above the client budget after those within it, whatever their skills", () => {
    expect(names("Python, Spark et Airflow sur Azure", 600, null)).toEqual([
      "Camille Durand",
      "Julien Moreau",
      "Sophie Lefèvre",
      "Mehdi Benali",
      "Inès Garnier",
    ]);
  });

  it("puts consultants not available on the start date after those who are", () => {
    expect(names("Python, Spark et Airflow sur Azure et AWS", null, "2027-01-10")).toEqual([
      "Sophie Lefèvre",
      "Mehdi Benali",
      "Camille Durand",
      "Julien Moreau",
      "Inès Garnier",
    ]);
  });

  it("counts a consultant free on the start date itself as staffable", () => {
    const mehdi = rankConsultants("", consultants, {
      maxDailyRate: 650,
      startDate: "2027-01-05",
    }).find((m) => m.consultant.name === "Mehdi Benali");
    expect(mehdi?.staffing).toEqual({ overBudgetBy: 0, lateForStart: false, staffable: true });
  });

  it("reports by how much the budget is exceeded and the late availability", () => {
    const julien = rankConsultants("", consultants, {
      maxDailyRate: 500,
      startDate: "2027-01-10",
    }).find((m) => m.consultant.name === "Julien Moreau");
    expect(julien?.staffing).toEqual({ overBudgetBy: 80, lateForStart: true, staffable: false });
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
  const all = rankConsultants("", consultants);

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
  const all = rankConsultants("", consultants);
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
