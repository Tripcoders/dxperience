export interface Service {
  index: string;
  title: string;
  hook: string;
  items: { title: string; detail: string }[];
  tags: string[];
}

/**
 * The four practice pillars — rewritten & sharpened from the source site's
 * capability sections into an AI-forward, outcome-led structure.
 */
export const services: Service[] = [
  {
    index: "01",
    title: "Product design",
    hook: "Strategy that survives contact with engineering.",
    items: [
      {
        title: "Strategic product vision & roadmap",
        detail:
          "Product strategy defined and prioritized from market research and business goals — abstract challenges translated into tangible, high-impact product bets with a sequenced path to revenue.",
      },
      {
        title: "Conversion & engagement optimization",
        detail:
          "A/B-tested design flows engineered to minimize friction and maximize the metrics that matter — sign-ups, retention, revenue. Every screen has a job; every job has a number.",
      },
      {
        title: "Risk mitigation via design excellence",
        detail:
          "End-to-end design leadership — discovery, prototyping, user testing — that validates concepts early and eliminates costly development rework before it happens.",
      },
      {
        title: "Cross-functional leadership",
        detail:
          "The crucial link between engineering, marketing and business stakeholders, keeping one unified product strategy aligned with technical feasibility and business outcomes.",
      },
    ],
    tags: ["Discovery", "Roadmapping", "Prototyping", "CRO", "UX research"],
  },
  {
    index: "02",
    title: "Front-end engineering",
    hook: "No hand-off. The design ships as code.",
    items: [
      {
        title: "End-to-end UI/UX ownership",
        detail:
          "The full interface realized by one mind — from high-fidelity mockup to production code — proactively solving the implementation problems that usually surface after hand-off.",
      },
      {
        title: "Performance & speed optimization",
        detail:
          "Interfaces built to demanding Core Web Vitals budgets, because speed is a conversion feature — critical for SEO, retention and revenue.",
      },
      {
        title: "Design system implementation & governance",
        detail:
          "Reusable component libraries that enforce consistency, collapse development time and keep technical debt low as the product scales.",
      },
      {
        title: "Cross-platform React mastery",
        detail:
          "The React ecosystem — Next.js, React Native, Redux, Electron — deployed strategically across web apps, PWAs and desktop for superior performance and reach.",
      },
    ],
    tags: ["Next.js", "React Native", "TypeScript", "Design systems", "WebGL", "PWAs"],
  },
  {
    index: "03",
    title: "Data science",
    hook: "Decisions with evidence, not opinions.",
    items: [
      {
        title: "Predictive & prescriptive modeling",
        detail:
          "Machine-learning models — churn prediction, customer segmentation — that inform business strategy and surface opportunities before the market shows them to you.",
      },
      {
        title: "Actionable insight generation",
        detail:
          "Deep analysis of complex datasets to expose root causes — drop-off points, performance bottlenecks — and recommend evidence-based fixes, not cosmetic ones.",
      },
      {
        title: "Objective decision frameworks",
        detail:
          "Statistically sound A/B test design and interpretation, so resource allocation follows validated ROI instead of the loudest voice in the room.",
      },
    ],
    tags: ["Churn models", "Segmentation", "A/B testing", "Analytics"],
  },
  {
    index: "04",
    title: "AI engineering",
    hook: "Agentic systems with a human in the loop.",
    items: [
      {
        title: "Intelligent product features",
        detail:
          "AI/ML-powered capabilities — recommendation engines, smart search, generative interfaces — that automate tasks, personalize experiences and build defensible competitive advantage.",
      },
      {
        title: "AI ethics & bias mitigation",
        detail:
          "Responsible-AI principles applied in design and development: models that stay fair, transparent and compliant, protecting brand reputation and user trust.",
      },
      {
        title: "Operational efficiency through automation",
        detail:
          "AI-driven automation of internal processes — support routing, document pipelines — that cuts operating costs and raises throughput measurably.",
      },
    ],
    tags: ["LLM UX", "Agentic workflows", "RAG", "MLOps", "Ethics"],
  },
];
