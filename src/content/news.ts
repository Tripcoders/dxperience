export interface NewsSection {
  heading?: string;
  paragraphs: string[];
}

export interface NewsArticle {
  slug: string;
  title: string;
  date: string;
  displayDate: string;
  category: "Insight" | "Studio" | "Shipping notes";
  excerpt: string;
  cover?: string;
  coverAlt?: string;
  readTime: string;
  body: NewsSection[];
}

export const news: NewsArticle[] = [
  {
    slug: "ai-in-design",
    title: "AI in design",
    date: "2026-02-25",
    displayDate: "Feb 25, 2026",
    category: "Insight",
    excerpt:
      "A comprehensive deep dive into how artificial intelligence is transforming UI and UX design — essential tools for every stage of the process, from Figma plugins to UX research and writing, and the immense value of an AI-centered design approach.",
    cover: "/media/blog/ai-in-design.png",
    coverAlt: "AI In Design — deep dive cover",
    readTime: "8 min",
    body: [
      {
        heading: "What it entails — and the current landscape",
        paragraphs: [
          "AI in design is not about robots taking over creative jobs; it's a paradigm shift in how designers work, think and create. At its core, it means using machine learning to augment human capability across the design lifecycle — automating the repetitive and mundane (resizing images, renaming layers, transcribing interviews) to free mental energy for strategic and creative thinking.",
          "Currently, AI is deeply embedded in the design landscape, moving rapidly from experimental to essential. It lives in standalone power tools and inside the major platforms themselves. AI now acts as a brilliant, ultra-fast junior designer or research assistant — a co-pilot that generates dozens of layout variations in seconds, summarizes hours of feedback into themes, or drafts UI copy from a single prompt. The focus is human-AI collaboration: the designer provides intent, strategy and empathetic oversight; the AI executes, iterates and scales at unprecedented speed.",
        ],
      },
      {
        heading: "Why embracing AI is crucial for modern designers",
        paragraphs: [
          "The primary value is efficiency and speed: teams move from ideation to prototyping to testing faster, so more ideas get explored and validated — and final products get better.",
          "Beyond speed, AI makes design decisions data-driven. It can analyze vast amounts of user data — click maps, session recordings, open-ended survey responses — far quicker than any human, uncovering behavioral patterns that would otherwise stay hidden. It improves accessibility and inclusivity by automatically checking contrast, suggesting alt text and flagging bias in language or imagery. Ultimately, AI handles the heavy lifting of data and production so designers can focus on what they do best: empathy, creativity and strategic problem-solving.",
        ],
      },
      {
        heading: "AI in Figma",
        paragraphs: [
          "Figma, the industry-standard collaborative design tool, has been embracing AI in two main forms: native features and a vibrant plugin ecosystem.",
          "Native features like Figma Make generate interactive prototypes from text descriptions, dramatically lowering the barrier to testing ideas; others create responsive auto-layout grids that generate clean code, bridging design and development. The real power, though, often lies in the community: Magician generates icons, images and UX copy from prompts directly on canvas; Automator batch-renames layers and applies style changes across dozens of frames; Blush offers AI-assisted illustration; Builder.io converts designs into code. Together they transform Figma from a drawing board into an intelligent workspace.",
        ],
      },
      {
        heading: "AI tools for designing UI",
        paragraphs: [
          "The landscape of UI design tools is exploding with innovation — beyond image generation into functional interface elements and full screen layouts.",
          "Uizard transforms hand-drawn sketches or text prompts into editable multi-screen wireframes in minutes — ideal for early-stage rapid prototyping. Midjourney and Adobe Firefly create unique visual assets, textures, mood boards and product imagery, with Firefly's generative fill significantly accelerating asset creation. Galileo AI generates fully-layered, high-fidelity UI from descriptions — describe a modern dark-mode finance dashboard and receive an editable starting point that saves hours of blank-canvas time. These tools shine at ideation, variation and breaking creative blocks — before the human touch refines what matters.",
        ],
      },
      {
        heading: "Research synthesis at scale",
        paragraphs: [
          "User research is often the most time-consuming part of the design process. AI is revolutionizing the synthesis of qualitative and quantitative data.",
          "Dovetail and Notably.ai transcribe interviews automatically, then cluster recurring themes, sentiment and insights across dozens of sessions — turning a week of analysis into an afternoon. Maze AI generates unbiased test questions, analyzes open-ended responses at scale, and surfaces friction from heatmaps and session data. Looppanel records, transcribes and synthesizes user calls into shareable insight clips. By handling data organization and first-pass synthesis, these tools let researchers spend their time on the high-value work: interpretation and actionable recommendation.",
        ],
      },
    ],
  },
  {
    slug: "designers-crucial-ai-era",
    title: "Why UI/UX designers are crucial in the AI era",
    date: "2025-04-27",
    displayDate: "Apr 27, 2025",
    category: "Insight",
    excerpt:
      "As AI reshapes product development, demand for skilled UI/UX designers is skyrocketing. Why companies are prioritizing human-centric design, the severe risks of an AI-only approach, and how the modern designer's role has evolved.",
    cover: "/media/blog/ai-era.png",
    coverAlt: "Why UI/UX designers matter in the AI era",
    readTime: "6 min",
    body: [
      {
        heading: "AI is elevating the discipline, not ending it",
        paragraphs: [
          "Generative AI tools can instantly produce a wireframe, suggest a palette or draft boilerplate copy — eliminating the busywork that used to consume hours. But AI entirely lacks context, empathy and strategic foresight. The modern designer's job has shifted from manual production to system orchestration: curating AI outputs, aligning them with human psychology, and crafting the invisible interactions — like how an AI assistant gracefully handles an error or asks for clarification without frustrating the user.",
        ],
      },
      {
        heading: "The risks of an AI-only approach",
        paragraphs: [
          "The biggest trap organizations fall into is assuming functional AI equals good user experience. Relying strictly on AI to generate interfaces produces a sea of sameness — generic, soulless products that fail to connect emotionally. Worse, AI is prone to algorithmic bias and hallucination; without a human designer as the user's advocate, companies ship interfaces that are confusing, inaccessible or alienating. If a competitor offers a seamlessly designed, empathetic journey while you ship a raw AI-generated wrapper, frustration and churn are inevitable.",
        ],
      },
      {
        heading: "What the role entails today",
        paragraphs: [
          "The scope of UI/UX has expanded far beyond wireframing and user testing. Today it includes Prompt UX — designing the inputs and outputs of AI systems so they feel natural and conversational. It demands deep ethical consideration: data privacy, and transparency about when users are interacting with AI. It means journey mapping for unpredictable, dynamic AI behavior, and design systems that adapt in real time to user context. The modern designer is part behavioral psychologist, part ethicist, part strategic partner to engineering.",
        ],
      },
      {
        heading: "Why companies are hiring designers more than ever",
        paragraphs: [
          "AI has drastically lowered the barrier to building software, flooding the market with apps and platforms. When any company can ship functional code instantly, baseline functionality stops being a competitive advantage — the experience becomes the advantage. Organizations are scrambling to hire seasoned designers because a flawless, differentiated UI/UX is the only way to stand out in a saturated market. AI can build the product; only human designers build the trust, loyalty and brand identity that keep users coming back.",
        ],
      },
      {
        heading: "The premium on deep expertise",
        paragraphs: [
          "AI can replicate the latest design trends instantly, but it cannot synthesize the nuanced intuition built from a decade of hands-on problem-solving. As the market floods with rapidly generated products, organizations actively seek veteran designers who bring strategic thinking and long-term vision — navigating complex user psychology, balancing business objectives, and anticipating friction before it happens. That seasoned, battle-tested expertise is the ultimate competitive moat. No algorithm replaces it.",
        ],
      },
    ],
  },
  {
    slug: "sapphire-production",
    title: "Sapphire System enters production",
    date: "2025-11-14",
    displayDate: "Nov 14, 2025",
    category: "Shipping notes",
    excerpt:
      "Six months of architecture-first design culminates: SB Insure's internal policy estate migrates fully onto Sapphire — automated claims routing, instant recall, compliance as code.",
    readTime: "3 min",
    body: [
      {
        paragraphs: [
          "The Sapphire System — our ground-up redesign of SB Insure's internal policy management platform — has completed its phased migration and entered full production. Every policy, policyholder and certificate of insurance in the estate now lives in one indexed repository with sub-second recall.",
          "The headline outcomes: automated claims routing with SLA clocks on every file (no stall without an owner), dynamic multi-step forms that encode compliance rules structurally, and a workspace that serves executives and agents from the same design system. The legacy maintenance tax — previously consuming up to 70% of the IT budget — is being redirected to product work.",
          "Read the full case study for the research, system architecture and engineering decisions behind the build.",
        ],
      },
    ],
  },
  {
    slug: "dxperience-3",
    title: "DXPERIENCE 3.0 — the agentic rebrand",
    date: "2026-01-09",
    displayDate: "Jan 9, 2026",
    category: "Studio",
    excerpt:
      "The practice rebrands around what it actually is now: an AI-forward UX & full-stack engineering studio. New site, deeper case studies, and the agentic workflow made visible.",
    readTime: "2 min",
    body: [
      {
        paragraphs: [
          "Twelve years in, the work has outgrown the portfolio format. DXPERIENCE 3.0 repositions the practice around its real output: AI-native product experiences — designed and engineered end to end, powered by localized agentic workflows that collapse the timeline between concept and code.",
          "The new site rebuilds every project as a full case study — problem space, research, system architecture, engineering decisions, trade-offs and measurable outcomes — because surface-level dribbble shots were never how products get made.",
          "Booking is open for Q1 2027. One slot remains.",
        ],
      },
    ],
  },
  {
    slug: "rewards-300-dau",
    title: "Rewards ecosystem hits 300%+ DAU lift",
    date: "2025-08-02",
    displayDate: "Aug 2, 2025",
    category: "Shipping notes",
    excerpt:
      "One quarter post-launch, MC Streaming's challenges-and-rewards ecosystem drives a 300%+ surge in daily actives exploring non-billing areas — and a 65% drop in add-on cart abandonment.",
    readTime: "2 min",
    body: [
      {
        paragraphs: [
          "The numbers are in from the first full quarter after launch: the interactive challenges engine drove a 300%+ increase in daily active users exploring non-billing areas of the platform. Gamifying standard actions — profile updates, package upgrades — produced a 40% uptick in organic account upgrades.",
          "The streamlined quick-view modal for add-on purchases cut drop-offs by 65%, and reward-coin redemptions surged accordingly. UI iteration cycles that once took a month now ship in sprints, thanks to the composable conditional-logic architecture underneath.",
          "The full teardown — research, economy design, engineering — lives in the Rewards case study.",
        ],
      },
    ],
  },
];

export function getArticle(slug: string): NewsArticle | undefined {
  return news.find((n) => n.slug === slug);
}
