export interface Social {
  label: string;
  href: string;
}

export const site = {
  name: "DXPERIENCE",
  mark: "DX®",
  role: "AI-forward UX & full-stack engineering",
  statement:
    "I design and engineer AI-native product experiences that ship, scale and convert.",
  description:
    "A remote-first design partner operating at the seam between product strategy, bespoke UX and production code — powered by localized, agentic AI workflows.",
  email: "taytronic416@gmail.com",
  phone: "+27 67 072 1211",
  phoneAlt: "+1 (236) 236-5678",
  location: "Remote-first — Johannesburg, ZA / Worldwide",
  timezone: "SAST",
  availability: "Available for work",
  availabilityDetail: "Booking Q1 2027 — 1 slot left",
  established: 2014,
  socials: [
    { label: "Behance", href: "https://www.behance.net/" },
    { label: "Dribbble", href: "https://dribbble.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/designer-x-299a40a2/" },
  ] as Social[],
  nav: [
    { label: "Work", to: "/work", index: "01" },
    { label: "Studio", to: "/about", index: "02" },
    { label: "Contact", to: "/contact", index: "03" },
  ],
};

export const stats = [
  { value: 12, suffix: "+", label: "Years of practice" },
  { value: 50, suffix: "+", label: "Happy clients worldwide" },
  { value: 200, suffix: "%", label: "Client revenue growth" },
  { value: 98, suffix: "%", label: "Satisfaction rate" },
];

export const marqueeWords = [
  "Product strategy",
  "UX architecture",
  "Design systems",
  "AI engineering",
  "Next.js",
  "Agentic workflows",
  "CRO",
  "Prototyping",
  "Data science",
  "Motion",
];
