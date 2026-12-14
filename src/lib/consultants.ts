export type Mission = {
  client: string;
  role: string;
  period: string;
  summary: string;
};

export type Consultant = {
  id: string;
  name: string;
  role: string;
  skills: string[];
  /** Taux journalier moyen, en euros hors taxes. */
  dailyRate: number;
  availability: string;
  availableNow: boolean;
  /** First day the consultant can start, as YYYY-MM-DD; null when free right away. */
  availableFrom: string | null;
  /** Most recent first. */
  missions: Mission[];
};

export const consultants: Consultant[] = [
  {
    id: "camille-durand",
    name: "Camille Durand",
    role: "Développeuse full-stack",
    skills: ["React", "TypeScript", "Node.js", "PostgreSQL", "AWS"],
    dailyRate: 600,
    availability: "Disponible immédiatement",
    availableNow: true,
    availableFrom: null,
    missions: [
      {
        client: "Enseigne de grande distribution",
        role: "Développeuse full-stack",
        period: "Mars 2026 – nov. 2026",
        summary: "Refonte du site de commande en ligne en React et Node.js, hébergé sur AWS.",
      },
      {
        client: "Mutuelle santé",
        role: "Développeuse front-end",
        period: "Juin 2025 – févr. 2026",
        summary: "Création de l'espace adhérent en React et TypeScript.",
      },
      {
        client: "Start-up de la logistique",
        role: "Développeuse back-end",
        period: "Sept. 2024 – mai 2025",
        summary: "Conception des API Node.js et de la base PostgreSQL de suivi des colis.",
      },
    ],
  },
  {
    id: "mehdi-benali",
    name: "Mehdi Benali",
    role: "Ingénieur DevOps",
    skills: ["Kubernetes", "Docker", "Terraform", "AWS", "CI/CD", "Python"],
    dailyRate: 650,
    availability: "Disponible le 5 janvier 2027",
    availableNow: false,
    availableFrom: "2027-01-05",
    missions: [
      {
        client: "Banque de détail",
        role: "Ingénieur DevOps",
        period: "Janv. 2026 – déc. 2026",
        summary: "Migration de 40 applications vers Kubernetes et automatisation des déploiements.",
      },
      {
        client: "Opérateur télécom",
        role: "Ingénieur cloud",
        period: "Avr. 2025 – déc. 2025",
        summary: "Mise en place de l'infrastructure AWS avec Terraform.",
      },
      {
        client: "Éditeur de logiciels",
        role: "Ingénieur DevOps",
        period: "Mai 2024 – mars 2025",
        summary: "Industrialisation des chaînes CI/CD et conteneurisation Docker.",
      },
    ],
  },
  {
    id: "sophie-lefevre",
    name: "Sophie Lefèvre",
    role: "Data engineer",
    skills: ["Python", "SQL", "Spark", "Airflow", "Azure", "Databricks"],
    dailyRate: 620,
    availability: "Disponible immédiatement",
    availableNow: true,
    availableFrom: null,
    missions: [
      {
        client: "Groupe d'assurance",
        role: "Data engineer",
        period: "Févr. 2026 – nov. 2026",
        summary: "Construction de la plateforme de données sur Azure et Databricks.",
      },
      {
        client: "Acteur de l'énergie",
        role: "Data engineer",
        period: "Mars 2025 – janv. 2026",
        summary: "Pipelines Spark et Airflow pour les données de consommation.",
      },
      {
        client: "Enseigne de e-commerce",
        role: "Analyste data",
        period: "Juin 2024 – févr. 2025",
        summary: "Modélisation SQL et scripts Python pour le suivi des ventes.",
      },
    ],
  },
  {
    id: "julien-moreau",
    name: "Julien Moreau",
    role: "Développeur Java",
    skills: ["Java", "Spring Boot", "Kafka", "Angular", "Oracle"],
    dailyRate: 580,
    availability: "Disponible le 1er février 2027",
    availableNow: false,
    availableFrom: "2027-02-01",
    missions: [
      {
        client: "Banque d'investissement",
        role: "Développeur Java",
        period: "Sept. 2025 – janv. 2027",
        summary:
          "Développement de services Spring Boot et de flux Kafka pour le traitement des ordres.",
      },
      {
        client: "Administration publique",
        role: "Développeur full-stack",
        period: "Oct. 2024 – août 2025",
        summary: "Refonte d'un portail usagers en Angular et Java.",
      },
      {
        client: "Constructeur automobile",
        role: "Développeur back-end",
        period: "Janv. 2024 – sept. 2024",
        summary: "Maintenance évolutive d'une application Java sur base Oracle.",
      },
    ],
  },
  {
    id: "ines-garnier",
    name: "Inès Garnier",
    role: "Cheffe de projet / Product Owner",
    skills: ["Scrum", "Agile", "Jira", "SAFe", "Product Owner"],
    dailyRate: 700,
    availability: "En mission jusqu'au 31 mars 2027",
    availableNow: false,
    availableFrom: "2027-04-01",
    missions: [
      {
        client: "Compagnie ferroviaire",
        role: "Product Owner",
        period: "Sept. 2025 – mars 2027 (en cours)",
        summary: "Pilotage du backlog de l'application de vente de billets dans un cadre SAFe.",
      },
      {
        client: "Banque en ligne",
        role: "Cheffe de projet",
        period: "Nov. 2024 – août 2025",
        summary: "Coordination de trois équipes Scrum pour le lancement d'une offre de crédit.",
      },
      {
        client: "Laboratoire pharmaceutique",
        role: "Product Owner",
        period: "Janv. 2024 – oct. 2024",
        summary: "Cadrage et suivi sous Jira d'un outil de gestion des essais cliniques.",
      },
    ],
  },
];
