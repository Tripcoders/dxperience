export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  /** The speaker's avatar (public/media/avatars). */
  avatar: string;
}

/** Source testimonials, lightly polished — real voices from the practice. */
export const testimonials: Testimonial[] = [
  {
    quote:
      "X doesn't just draw screens — he deconstructs user friction. He identified a critical drop-off in our onboarding flow that we'd missed for months. The redesigned UX logic didn't just look better, it lifted conversion by 25%.",
    name: "Collin",
    role: "Product lead",
    avatar: "/media/avatars/collin.png",
  },
  {
    quote:
      "It is incredibly rare to find a senior designer who can actually talk shop with the backend team. His frontend expertise meant every design landed both beautiful and technically optimized — ready to ship.",
    name: "Matty Lawson",
    role: "CEO & Founder",
    avatar: "/media/avatars/matty.png",
  },
  {
    quote:
      "X understands that design is a business tool. By streamlining our checkout UI and optimizing frontend performance, he directly contributed to a record-breaking quarter. A massive asset to any product team.",
    name: "Chloe Simat",
    role: "Head of Digital",
    avatar: "/media/avatars/chloe.png",
  },
  {
    quote:
      "X is a unicorn. He delivered high-fidelity UI and then wrote the React components to match. His code is as clean and thoughtful as his designs — modular, accessible, performant. He owns the entire product lifecycle.",
    name: "Leo V",
    role: "CTO",
    avatar: "/media/avatars/leo.png",
  },
];

export interface Faq {
  q: string;
  a: string;
}

export const faqs: Faq[] = [
  {
    q: "How do you operate as a design partner rather than a traditional agency?",
    a: "I embed as a consultant, not a vendor. Instead of handing off static screens, I own the entire journey — problem discovery, UX logic, front-end architecture and the shipped product. That collapses the traditional design-to-development pipeline: one system of thinking from first research to production deploy, with no translation loss between teams.",
  },
  {
    q: "How do you approach UX for AI-native and LLM-driven products?",
    a: "AI products fail on the edges — latency, hallucination, ambiguous intent. I design human-in-the-loop interactions that make machine reasoning legible: streaming states instead of spinners, confidence instead of false certainty, graceful clarification instead of dead ends. The interface is engineered to mask model processing time with motion and communicate thinking states honestly.",
  },
  {
    q: "Our current MVP is bloated and failing to convert. How do you fix this?",
    a: "A structured audit first: analytics forensics to locate drop-off, a technical-debt inventory, and a UX logic review against the original jobs-to-be-done. Then restructuring — bloated flows become lean micro-solutions, dead features get cut, and the highest-leverage screens get rebuilt to convert. Every change is A/B tested so the fix is validated, not assumed.",
  },
  {
    q: "Do you handle front-end architecture, or just the UI/UX design?",
    a: "Both — that is the point. I architect the front-end: component systems, state strategy, performance budgets, rendering strategy. The design and the code come from the same mind, which is why the results feel coherent and ship fast.",
  },
  {
    q: "How do you de-risk a product before committing to expensive engineering sprints?",
    a: "Rapid, agentic prototyping. High-fidelity, interactive prototypes are validated with real users before a single production sprint is booked. Concepts get tested, killed or doubled-down on while they're still cheap — discovery, prototyping and user testing happen in days, not quarters.",
  },
  {
    q: "What does the initial onboarding and engagement look like?",
    a: "Week one is a deep-dive: architecture, business objectives and user flows mapped, AI integration points identified, technical debt inventoried. You receive a precise, de-risked roadmap. From there we move in weekly cycles — design, build, measure — with full visibility at every step. Short and long-term engagements both welcome.",
  },
];
