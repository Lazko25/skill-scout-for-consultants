import { describe, expect, it } from "vitest";
import { consultants } from "../lib/consultants";
import { findMatchedSkills, rankConsultants } from "../lib/matching";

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
    expect(findMatchedSkills("NodeJS, Postgres et k8s", ["Node.js", "PostgreSQL", "Kubernetes"])).toEqual([
      "Node.js",
      "PostgreSQL",
      "Kubernetes",
    ]);
  });
});
