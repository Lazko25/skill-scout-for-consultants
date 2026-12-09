export type Consultant = {
  id: string;
  name: string;
  role: string;
  skills: string[];
  /** Taux journalier moyen, en euros hors taxes. */
  dailyRate: number;
  availability: string;
  availableNow: boolean;
};

export const consultants: Consultant[] = [
  {
    id: "camille-durand",
    name: "Camille Durand",
    role: "Développeuse full-stack",
    skills: ["React", "TypeScript", "Node.js", "PostgreSQL", "AWS"],
    dailyRate: 550,
    availability: "Disponible immédiatement",
    availableNow: true,
  },
  {
    id: "mehdi-benali",
    name: "Mehdi Benali",
    role: "Ingénieur DevOps",
    skills: ["Kubernetes", "Docker", "Terraform", "AWS", "CI/CD", "Python"],
    dailyRate: 650,
    availability: "Disponible le 5 janvier 2027",
    availableNow: false,
  },
  {
    id: "sophie-lefevre",
    name: "Sophie Lefèvre",
    role: "Data engineer",
    skills: ["Python", "SQL", "Spark", "Airflow", "Azure", "Databricks"],
    dailyRate: 620,
    availability: "Disponible immédiatement",
    availableNow: true,
  },
  {
    id: "julien-moreau",
    name: "Julien Moreau",
    role: "Développeur Java",
    skills: ["Java", "Spring Boot", "Kafka", "Angular", "Oracle"],
    dailyRate: 580,
    availability: "Disponible le 1er février 2027",
    availableNow: false,
  },
  {
    id: "ines-garnier",
    name: "Inès Garnier",
    role: "Cheffe de projet / Product Owner",
    skills: ["Scrum", "Agile", "Jira", "SAFe", "Product Owner"],
    dailyRate: 700,
    availability: "En mission jusqu'au 31 mars 2027",
    availableNow: false,
  },
];
