export interface PainPoint {
  title: string;
  detail: string;
}

export interface Metric {
  value: string;
  label: string;
}

/** A product surface in a multi-surface UX case (website / web app / mobile app). */
export interface Surface {
  kind: string;
  title: string;
  detail: string;
}

/** A production screen in the case gallery. width/height drive the
 *  aspect-aware gallery layout (portrait tiles vs. wide spans). */
export interface ScreenShot {
  src: string;
  alt: string;
  caption: string;
  /** Intrinsic width, px — powers the responsive span logic. */
  width?: number;
  /** Intrinsic height, px. */
  height?: number;
}

/** A legacy-system capture — the "before" gallery in the problem section. */
export interface LegacyShot {
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
}

/** A numbered UX flow distilled from wireframes. */
export interface Flow {
  title: string;
  detail: string;
  steps: string[];
}

/** Block vocabulary of the lo-fi wireframe kit. */
export type WireBlockKind =
  | "status"
  | "title"
  | "search"
  | "segment"
  | "card"
  | "hero"
  | "rows"
  | "list"
  | "input"
  | "textarea"
  | "cta"
  | "tabbar"
  | "bubbles"
  | "empty"
  | "balance"
  | "avatar-row";

/** The device a wireframe frame is drawn for — mobile, tablet or desktop.
 *  Each device renders at its own chrome + aspect so the same flow reads
 *  correctly at every breakpoint. */
export type WireDevice = "mobile" | "tablet" | "desktop";

/** A lo-fi wireframe drawn from an ordered block spec. */
export interface WireframeFrame {
  title: string;
  caption: string;
  /** The viewport this frame is designed for (default: mobile). */
  device?: WireDevice;
  blocks: { kind: WireBlockKind; label?: string }[];
}

/** A heat map: a production screen plus attention zones in percent coords. */
export interface HeatmapSpec {
  src: string;
  alt: string;
  caption: string;
  zones: { x: number; y: number; r: number; heat: number }[];
}

/** One version inside a design-iteration sequence. */
export interface IterationSpec {
  src: string;
  alt: string;
  label: string;
  verdict: string;
  caption: string;
}

/** A playable video showcase — the living screenshot: a real capture of
 *  the shipped experience the reader can play, pause and scrub. */
export interface VideoShowcase {
  src: string;
  poster: string;
  title: string;
  caption: string;
  /** Interaction notes — what to watch for in the loop. */
  notes: string[];
  /** The loop's length, for the card ("0:29 loop"). */
  duration: string;
}

/** One teardown block: the intent, the pattern, and the code that
 *  ships it — how a given interaction was actually built. */
export interface TeardownBlock {
  title: string;
  intent: string;
  tech: string[];
  snippet: { lang: string; code: string };
}

/** The design-language section: the palette, the type, the components
 *  that make the product read as one voice. */
export interface DesignLanguageSpec {
  narrative: string;
  palette: { name: string; hex: string; use: string }[];
  type: { name: string; role: string; detail: string }[];
  components: { name: string; detail: string }[];
}

/** One slide of the interactive pillar tabs — the product's own
 *  showcase pattern, rebuilt as a playable element in the case. */
export interface PillarTab {
  label: string;
  /** The slide's background color. */
  color: string;
  /** Text color on the slide. */
  ink: string;
  headline: string;
  body: string;
  /** Floating asset chips — labels drifting around the slide. */
  chips: { label: string; rotate: number; drift: number }[];
}

/** The responsive proof: the same screen rendered at two viewports,
 *  side by side, switchable by the reader. */
export interface ResponsiveDuoSpec {
  narrative: string;
  frames: { label: string; width: number }[];
  screens: {
    src: string;
    alt: string;
    /** The short tab label ("Home"). */
    label: string;
    /** The one-line description under the picker. */
    note?: string;
    width?: number;
    height?: number;
  }[];
}

/** One audited codebase — the "front doors" evidence: what it is, where it
 *  lives, and what it costs the business. */
export interface CodebaseCard {
  name: string;
  /** The stack, in one short line — "Java / JSP". */
  stack: string;
  /** Where it lives — "direct.capitecbank.co.za". */
  host: string;
  /** What it does — one line. */
  role: string;
  /** The longer diagnostic. */
  detail: string;
  /** What it costs — the ✗ bullets. */
  costs: string[];
}

/** A before/after comparison pair — the legacy flow's failures against
 *  the redesign's fixes, point for point. */
export interface BeforeAfterPair {
  title: string;
  beforeLabel: string;
  before: string[];
  afterLabel: string;
  after: string[];
}

/** One Nielsen heuristic row: the legacy score, the redesign score and
 *  the justification that bridges them. */
export interface HeuristicRow {
  name: string;
  legacy: number;
  redesign: number;
  justification: string;
}

/** One WCAG audit category: the legacy failure, the redesign fix, and
 *  the snippet that ships it — so engineering can verify against spec. */
export interface WcagCard {
  title: string;
  legacyIssue: string;
  redesignFix: string;
  snippet?: { lang: string; code: string };
}

/** One UX psychology principle — the definition and the concrete UI
 *  element that applies it. */
export interface PsychologyCard {
  name: string;
  definition: string;
  application: string;
}

/** One microinteraction spec — timing, easing, what it communicates and
 *  the CSS that ships it. */
export interface MotionCard {
  name: string;
  timing: string;
  detail: string;
  code: string;
  surfaces: string[];
}

/** One row of the ROI summary table. */
export interface RoiRow {
  metric: string;
  current: string;
  redesign: string;
  delta: string;
  annualised: string;
}

/** One phase of the end-to-end UX process. */
export interface PhaseCard {
  name: string;
  summary: string;
  deliverables: string[];
}

/** One rollout stage — the phased feature-flag plan. */
export interface RolloutPhase {
  title: string;
  window: string;
  detail: string;
}

/** A findings graph — testing, analytics and outcomes drawn as charts.
 *  kind "bar": one series of bars; "grouped": legacy vs redesign side by
 *  side; "line": a trend; "donut": a split. */
export interface ChartSpec {
  title: string;
  subtitle?: string;
  kind: "bar" | "grouped" | "line" | "donut";
  /** Category labels (bar/grouped/line) or slice labels (donut). */
  labels: string[];
  /** One series per bar group / line / donut ring. */
  series: { name: string; values: number[] }[];
  /** Unit suffix rendered on ticks/labels ("%", "ms", "calls"). */
  unit?: string;
  note?: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  category: string;
  disciplines: string[];
  year: string;
  industry: string;
  client: string;
  duration: string;
  cover: string;
  coverAlt: string;
  /** Optional video cover — the living preview: plays muted + looped as
   *  the case hero (poster first, video data streams under it). */
  coverVideo?: { src: string; poster: string };
  featured: boolean;
  overview: string[];
  problem: {
    narrative: string;
    painPoints: PainPoint[];
    /** Optional legacy-system captures — the "before" state, shown with
     *  the problem narrative and explained in their captions. */
    legacy?: LegacyShot[];
  };
  research: {
    narrative: string;
    methods: string[];
    insights: Metric[];
  };
  strategy: {
    narrative: string;
    moves: PainPoint[];
  };
  system: {
    narrative: string;
    decisions: PainPoint[];
    stack: string[];
  };
  engineering: {
    narrative: string;
    highlights: PainPoint[];
    snippet: { lang: string; code: string };
  };
  outcomes: {
    narrative: string;
    metrics: Metric[];
  };
  tradeoffs: PainPoint[];
  quote: { text: string; name: string; role: string };
  /** Optional live-build link — the shipped product, visitable. */
  liveUrl?: { href: string; label: string };
  /** Optional live interactive demo — the shipped build's components
   *  rebuilt playable inside the case, with a session recorder. */
  liveDemo?: { narrative: string };
  /** Optional UX-case extensions — rendered only when present. */
  surfaces?: Surface[];
  screens?: ScreenShot[];
  screensNarrative?: string;
  breakImage?: { src: string; alt: string };
  flows?: Flow[];
  flowsNarrative?: string;
  sectionLabels?: { research?: string; system?: string };
  /** Optional personas — the researched cast the design serves, each
   *  with their goals, frustrations, a user story and a voice. */
  personas?: {
    narrative: string;
    cast: {
      name: string;
      /** The archetype label — "The family CFO". */
      archetype: string;
      /** One line on who they are. */
      intro: string;
      goals: string[];
      frustrations: string[];
      /** The user story — "As a…, I want…, so that…". */
      story: string;
      quote: string;
    }[];
  };
  /** Optional lo-fi wireframe gallery. */
  wireframes?: { narrative: string; frames: WireframeFrame[] };
  /** Optional usability-testing section with attention heat maps. */
  testing?: {
    narrative: string;
    methods: string[];
    findings: Metric[];
    heatmaps: HeatmapSpec[];
    /** Findings drawn as graphs — the analytics layer. */
    charts?: ChartSpec[];
  };
  /** Optional design-iteration sequence. */
  iterations?: { narrative: string; versions: IterationSpec[] };
  /** Optional playable video showcases — the living screenshots. */
  videos?: { narrative: string; items: VideoShowcase[] };
  /** Optional interactive pillar tabs — the showcase, playable. */
  pillars?: { narrative: string; tabs: PillarTab[] };
  /** Optional responsive proof: same screen, two viewports. */
  responsive?: ResponsiveDuoSpec;
  /** Optional design-language section. */
  designLanguage?: DesignLanguageSpec;
  /** Optional code teardown section. */
  teardowns?: { narrative: string; blocks: TeardownBlock[] };
  /** Optional audited-codebase cards — the legacy "front doors". */
  codebases?: { narrative: string; items: CodebaseCard[] };
  /** Optional before/after comparison pairs. */
  beforeAfter?: { narrative: string; pairs: BeforeAfterPair[] };
  /** Optional Nielsen heuristic evaluation table. */
  heuristics?: {
    narrative: string;
    rows: HeuristicRow[];
    source?: string;
  };
  /** Optional WCAG accessibility audit cards. */
  wcag?: { narrative: string; cards: WcagCard[] };
  /** Optional UX psychology principles. */
  psychology?: { narrative: string; cards: PsychologyCard[] };
  /** Optional microinteraction & animation system. */
  motion?: { narrative: string; items: MotionCard[] };
  /** Optional ROI summary table. */
  roi?: {
    rows: RoiRow[];
    total: { value: string; label: string };
    note?: string;
  };
  /** Optional end-to-end UX process phases. */
  process?: { narrative: string; phases: PhaseCard[] };
  /** Optional phased rollout plan. */
  rollout?: { phases: RolloutPhase[] };
  /** Optional standalone analytics section — findings as graphs. */
  analytics?: { narrative: string; charts: ChartSpec[] };
}

export const projects: CaseStudy[] = [
  {
    slug: "rewards",
    title: "Rewards",
    tagline:
      "A streaming app rebuilt around a reward-centered ecosystem that pays users back for watching.",
    summary:
      "Complete UI/UX redesign and front-end overhaul of a streaming platform's interactive ecosystem — turning a transactional billing utility into a daily-destination storefront and rewards wallet.",
    category: "UI / UX Design",
    disciplines: ["strategy", "ux", "design system", "front-end", "gamification"],
    year: "2025",
    industry: "Entertainment & Gaming",
    client: "MC Streaming",
    duration: "1 Year",
    cover: "/media/projects/rewards.jpg",
    coverAlt: "Rewards — streaming ecosystem app interface",
    featured: true,
    overview: [
      "Rewards is the complete UI/UX redesign and front-end architectural overhaul of a major streaming platform's app ecosystem — a centralized digital storefront and rewards wallet bridging account utility (billing, package management) with lifestyle engagement (streaming add-ons, gaming, partner deals).",
      "The core job of the system is transformational: turn passive subscribers into active participants. Fiat balances, digital reward coins, tier tracking and one-click add-on purchases consolidate into a single intuitive dashboard — with third-party value like Disney+, Hulu and partner flights wired directly into the app's internal economy.",
    ],
    /* The gamification ecosystem, screen by screen — the app's four layers
     * (home storefront, tier progression, minigames, rewards wallet) plus the
     * add-on purchase flow that ties them together, closed by the tier-status
     * hero shot. */
    screensNarrative:
      "One dark system, four layers. The home storefront leads with money facts — balance, due date, viewing days — and folds packages, rewards and challenges beneath it. Tier progression turns loyalty into a visible sport; Ziggy Verse and the challenges feed it; the wallet and storefront spend it. Near-black surfaces, teal coin-cost pills, magenta-to-blue gradient CTAs and scalloped badge shapes carry one design language across every layer.",
    screens: [
      {
        src: "/media/projects/rewards/screen-3.webp",
        alt: "Rewards app home storefront — welcome, account balances card with amount due and viewing days, billing options and pay actions, the package card beneath",
        caption:
          "Home storefront (top) — the money facts first: account balance, next payment, viewing days left, available funds; billing options and a one-tap pay action; the package card with decoder and stream counts, smart-card number and add-ons beneath.",
      },
      {
        src: "/media/projects/rewards/screen-4.webp",
        alt: "Rewards app home scrolled — the full package card with manage account, then the join-rewards invitation with a golden trophy illustration",
        caption:
          "Home storefront (scrolled) — the package card closes on Manage account, then the rewards join pitch: an illustrated hand holding a golden trophy above a phone — Join rewards and win big, the program's promise in one line.",
      },
      {
        src: "/media/projects/rewards/screen-1.webp",
        alt: "Rewards tier status — 30 stars till Legend, Superstar Tier in gold, progress bar with you-are-here star, quick actions and challenges beneath",
        caption:
          "Tier progression — loyalty as a visible sport: stars till Legend, Superstar Tier, the progress bar with its you-are-here star, tier benefits one tap away; gifts and competition entries as quick actions; the challenges engine beneath.",
      },
      {
        src: "/media/projects/rewards/screen-2.webp",
        alt: "Rewards games — the Ziggy Verse minigame banner with its Play now and Earn 2000 coins pills, and the rewards wallet balance beneath",
        caption:
          "The play-to-earn loop — Ziggy Verse as the featured minigame (Play now, Earn 2000 coins), the carousel paging to more games, and the rewards wallet beneath: the coin balance in gradient numerals.",
      },
      {
        src: "/media/projects/rewards/screen-5.webp",
        alt: "Rewards storefront — Transactions and Wallet toggle, the wallet balance card, latest deals with the airline partner offer",
        caption:
          "The storefront (top) — the Rebba wallet between transactions and balance: latest deals first, the airline partner offer — business-class rewards, air miles, a VIP lounge per ten flights — over a sunset photograph.",
      },
      {
        src: "/media/projects/rewards/screen-6.webp",
        alt: "Rewards storefront scrolled — top deals as category tiles, then the Premier League partner offer priced at 500 coins",
        caption:
          "The storefront (scrolled) — top deals as category tiles (movies, vouchers), then the featured partner offer: the Premier League package on Supersport Bet, priced in coins — 500, the same currency the minigames pay.",
      },
      {
        src: "/media/projects/rewards/add-on-purchase.webp",
        alt: "Add-on purchase — the Disney+ confirmation sheet over the scalloped brand badge",
        caption:
          "The add-on quick-view — the Disney+ add-on selected; the confirmation sheet states the exchange in one screen — a few clicks from unlocking a world of content — with a gradient Continue. The whole purchase is a modal, not a journey.",
      },
      {
        src: "/media/projects/rewards/add-on-success.webp",
        alt: "Add-on purchase success modal — add-on successfully added to package, go to dashboard or spend at the Home of Rewards",
        caption:
          "Purchase confirmed — the success modal: add-on added to the package for the rest of the month, then the fork — Go to Dashboard, or Spend at the Home of Rewards. The loop closes by pointing at the next one.",
      },
      {
        src: "/media/projects/rewards/quick-actions.webp",
        alt: "Rewards quick actions — top up wallet, subscription discounts, make payments, access streaming",
        caption:
          "Quick actions — the wallet's utility layer as a 2×2: Top Up Wallet, Subscription Discounts, Make Payments, Access Streaming. Every chore the gamification layer turns into progression lives one sheet away.",
      },
    ],
    breakImage: {
      src: "/media/projects/rewards/hero-rocks.webp",
      alt: "Rewards — the streaming app's tier-status screen on a phone balanced on a rock",
    },
    flows: [
      {
        title: "Tier progression — stars to Legend",
        detail:
          "Loyalty as a visible sport: every login, stream and purchase pays stars; the tier bar shows exactly where the user stands and what the next tier pays.",
        steps: [
          "Open the app — the tier card reads '30 stars till Legend' with Superstar Tier in gold",
          "Watch, play or pay — each action adds stars, the you-are-here star sliding right",
          "Tap See tier benefits — the tier's full value proposition in one sheet",
          "Cross the line — the tier flips, the wallet pays the reward, the next bar starts",
        ],
      },
      {
        title: "One-tap add-on purchase",
        detail:
          "The purchase that died in four screens, rebuilt as a modal: exact coin cost beside its fiat equivalent, one confirm, success in three taps.",
        steps: [
          "Pick an add-on (e.g. Disney+) — the quick-view sheet rises with the brand badge",
          "Continue — the quote states the coin cost beside its fiat equivalent",
          "Confirm — the purchase executes against the wallet, no cart, no checkout",
          "Success — 'Add-on successfully added to package', then the fork: Go to Dashboard or Spend at the Home of Rewards",
        ],
      },
      {
        title: "The wallet & storefront loop",
        detail:
          "Rebba — the storefront wallet: balances in both currencies, partner deals as the spend surface, quick actions as the utility layer.",
        steps: [
          "Open the storefront — the Transactions / Wallet toggle, the balance card leads",
          "Browse latest and top deals — partner offers priced in coins: flights, Premier League, movies, vouchers",
          "Top up or spend — quick actions: top up wallet, subscription discounts, make payments, access streaming",
          "Earn back — every spend feeds stars; the loop restarts",
        ],
      },
      {
        title: "Play-to-earn — Ziggy Verse",
        detail:
          "Minigames as the dopamine engine: play pays coins, coins fund the storefront, the storefront funds more play.",
        steps: [
          "Open Games — Ziggy Verse featured with its Earn 2000 coins pill",
          "Play now — the minigame session runs inside the app",
          "Collect — winnings land in the wallet balance beside the games carousel",
          "Spend — the storefront's deals priced in the same coin the games pay",
        ],
      },
    ],
    flowsNarrative:
      "The gamification UX, distilled: four loops, one currency. Tier progression pays status; the minigames pay coins; the wallet and storefront spend them; the add-on quick-view closes the loop in three taps. Each flow was wireframed, prototyped and A/B tested as configuration — the challenge engine ships campaigns, not screens.",
    problem: {
      narrative:
        "The legacy app functioned as a basic utility — and failed to drive meaningful engagement or capitalize on its digital real estate. It was a purely transactional, grudge-purchase destination: users logged in to pay bills or fix errors, then left. There was no motivation loop, no visible loyalty value, and every attempt to claim a reward or buy an add-on died in a convoluted multi-step flow.",
      painPoints: [
        {
          title: "Disconnected ecosystem",
          detail:
            "Users navigated disparate, clunky menus to pay bills, check rewards or buy add-ons — high drop-off rates before transactions could ever complete.",
        },
        {
          title: "Invisible value proposition",
          detail:
            "Reward points and loyalty tiers were hidden behind poor navigation, rendering the entire loyalty program ineffective.",
        },
        {
          title: "High-friction add-ons",
          detail:
            "Buying a digital add-on like a Disney+ voucher meant convoluted steps instead of a simple, transparent exchange of reward coins — massive cart abandonment.",
        },
        {
          title: "Rigid development cycles",
          detail:
            "The legacy codebase required new dependencies for minor UI variations. Rapid iteration and A/B testing of gamified elements was tedious and resource-heavy.",
        },
      ],
    },
    research: {
      narrative:
        "The redesign was validated with a dual-lens research pass: behavioral analytics on the existing app to locate exactly where sessions died, paired with moderated interviews across subscriber tiers — from daily streamers to annual bill-payers. Findings converged on one insight: users wanted the app to reward attention, not just collect payment.",
      methods: [
        "Funnel & drop-off analytics",
        "Moderated user interviews",
        "Loyalty tier segmentation",
        "Competitive teardown (streaming + fintech wallets)",
      ],
      insights: [
        { value: "71%", label: "of sessions touched billing only — nothing else" },
        { value: "4+", label: "screens to complete a simple add-on purchase" },
        { value: "0", label: "touchpoints surfacing tier status or earnable points" },
      ],
    },
    strategy: {
      narrative:
        "The strategic bet: stop designing a billing app with perks bolted on, and start designing an internal economy. Every screen answers 'what does the user earn here?' — consolidating fiat and coin balances, tier progression and partner value into one glanceable system that makes the app a daily destination fueled by interactivity.",
      moves: [
        {
          title: "From utility to economy",
          detail:
            "Repositioned the app from grudge-purchase tool to a storefront-and-wallet hybrid where watching, paying and playing all feed one visible balance.",
        },
        {
          title: "Flatten the hierarchy",
          detail:
            "Latest deals, top deals and quick actions (top up wallet, access streaming) pulled to a single storefront surface — navigation depth collapsed from four layers to one.",
        },
        {
          title: "Reward the loop, not the transaction",
          detail:
            "Gamified standard account actions — profile completion, package upgrades — through a challenges engine that converts chores into progression.",
        },
      ],
    },
    system: {
      narrative:
        "The visual and structural redesign solved the core friction points by introducing a premium, unified digital storefront with a wallet at its center.",
      decisions: [
        {
          title: "The unified storefront & wallet",
          detail:
            "A dedicated storefront elegantly toggles between fiat currency and digital coins, centralizing deals and quick actions — completely flattening the navigation hierarchy.",
        },
        {
          title: "Frictionless quick-view flows",
          detail:
            "Add-on purchases (e.g. a Disney+ subscription) reduced to an elegant modal-driven exchange: exact coin cost shown, quote generated, purchase confirmed in a few taps. Cart abandonment eliminated.",
        },
        {
          title: "Actionable gamification",
          detail:
            "Challenges (e.g. 'Stream Hulu free') and Ziggy Verse minigames placed directly beneath tier status — an immediate dopamine loop that rewards daily logins and exploration.",
        },
        {
          title: "Conditional logic architecture",
          detail:
            "Reusable conditional UI logic replaced hard-coded screens, letting the team compose new flows without new dependencies — the foundation for A/B testing velocity.",
        },
      ],
      stack: ["Design System", "React", "Conditional Logic Engine", "A/B Testing", "Motion"],
    },
    engineering: {
      narrative:
        "The front-end was re-architected around composition: a lean component system with declarative conditional logic, so product could assemble and test variations without engineering tickets. Feature deployment times dropped from month-long UI updates to sprint-based releases.",
      highlights: [
        {
          title: "Composable challenge engine",
          detail:
            "Challenges, rewards and tiers modeled as data — not screens — so new campaigns ship as configuration, not code.",
        },
        {
          title: "Zero-dependency variation",
          detail:
            "UI variants driven by tokens and conditional props, killing the install-a-package-for-a-tweak anti-pattern of the legacy build.",
        },
        {
          title: "Latency-aware motion",
          detail:
            "Micro-interactions choreographed to mask network latency in wallet toggles and quote generation — perceived performance matched the premium visual bar.",
        },
      ],
      snippet: {
        lang: "tsx",
        code: `// Challenges ship as data — the engine renders any campaign
const challenge = defineChallenge({
  id: "stream-hulu-free",
  reward: { coins: 500, tier: "+40 XP" },
  progress: (s) => s.minutesStreamed("hulu") / 60,
  cta: quickView({
    quote: coins(500),
    confirm: oneTapRedeem,
  }),
});`,
      },
    },
    outcomes: {
      narrative:
        "The strategic implementation of the challenges-and-rewards ecosystem delivered immediate, transformative metrics across engagement, conversion and velocity.",
      metrics: [
        { value: "300%+", label: "surge in DAU exploring non-billing areas" },
        { value: "40%", label: "uptick in organic account upgrades" },
        { value: "−65%", label: "cart abandonment on add-on purchases" },
        { value: "Sprint", label: "UI updates: month-long → sprint-based" },
      ],
    },
    tradeoffs: [
      {
        title: "Gamification depth vs. cognitive load",
        detail:
          "Challenges and minigames drive engagement, but stacking them risks overwhelming a bill-payer. Resolved with progressive disclosure — the loop reveals itself as users engage, never all at once.",
      },
      {
        title: "Coin economy transparency",
        detail:
          "Dual currencies invite confusion if exchange value is opaque. Quick-view modals always show exact coin cost and fiat equivalent side-by-side.",
      },
    ],
    wireframes: {
      narrative:
        "The rewards loop, drawn for the surfaces it lives on: three mobile frames carry the daily loop (storefront, tier status, wallet), one tablet frame carries the storefront's wider grid — the same card anatomy and coin language flowing through every viewport, one system the member never re-learns.",
      frames: [
        {
          title: "Home storefront · mobile",
          device: "mobile",
          caption:
            "The money facts first: balance, next payment, viewing days — then the package card, the rewards pitch and the challenges engine beneath. Every glance answers 'what do I have, what's next'.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Welcome back" },
            { kind: "balance", label: "Balance · due · days left" },
            { kind: "card", label: "Package card" },
            { kind: "rows", label: "Billing options · pay action" },
            { kind: "tabbar", label: "Home · Rewards · Games · Wallet" },
          ],
        },
        {
          title: "Tier status · mobile",
          device: "mobile",
          caption:
            "Loyalty as a visible sport: stars till Legend, the progress bar with its you-are-here star, tier benefits one tap away — the emotional core of the loop in one screen.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Superstar Tier" },
            { kind: "balance", label: "30 stars till Legend" },
            { kind: "rows", label: "Progress bar · you-are-here" },
            { kind: "list", label: "Tier benefits · quick actions" },
          ],
        },
        {
          title: "Rewards wallet · mobile",
          device: "mobile",
          caption:
            "The coin balance in gradient numerals, transactions and deals one toggle apart — spending feels as immediate as earning.",
          blocks: [
            { kind: "status" },
            { kind: "segment", label: "Transactions / Wallet" },
            { kind: "balance", label: "Coin balance" },
            { kind: "list", label: "Latest deals" },
            { kind: "cta", label: "Redeem" },
          ],
        },
        {
          title: "Storefront grid · tablet",
          device: "tablet",
          caption:
            "At tablet width the storefront breathes: deals as a two-up grid with the wallet docked beside the carousel — more shelf, same glanceability.",
          blocks: [
            { kind: "title", label: "Home of Rewards" },
            { kind: "balance", label: "Coin balance docked" },
            { kind: "card", label: "Featured deal — airline partner" },
            { kind: "card", label: "Top deals grid" },
            { kind: "cta", label: "Spend coins" },
          ],
        },
      ],
    },
    testing: {
      narrative:
        "Six participants, five tasks, one question underneath them all: does a member understand the coin economy without a tutorial? The sessions ran on the interactive prototype with eye-tracking on the first three tasks; the charts draw what the instrumented log recorded. The verdict: the loop explains itself when the wallet is one toggle from everything.",
      methods: [
        "Six-participant moderated usability test",
        "First-impression testing (5-second tests on the storefront)",
        "Coin-economy comprehension interviews",
        "Eye-tracking on the tier and wallet screens",
        "Prototype analytics (task abandonment instrumentation)",
      ],
      findings: [
        { value: "6/6", label: "participants explained the coin economy after one loop — unprompted" },
        { value: "5s", label: "median time to locate the wallet from any tab" },
        { value: "0", label: "tutorial opens needed — the loop teaches itself" },
        { value: "92%", label: "first-attempt success on the add-on quick-view purchase" },
      ],
      charts: [
        {
          title: "Where coins get earned",
          subtitle: "Share of coin issuance by source, first 60 days",
          kind: "donut",
          labels: ["Challenges engine", "Ziggy Verse minigames", "Tier milestones", "Add-on bonuses"],
          series: [{ name: "Coin issuance", values: [42, 28, 19, 11] }],
          unit: "%",
          note: "The challenges engine leads issuance — daily quests, not one-off bonuses, drive the habit.",
        },
        {
          title: "First-session task success",
          subtitle: "First-attempt completion, V1 concept vs shipped design (n=6)",
          kind: "grouped",
          labels: ["Find the wallet", "Redeem a deal", "Understand the tier", "Add a payment method"],
          series: [
            { name: "V1 concept", values: [50, 33, 17, 67] },
            { name: "Shipped", values: [100, 92, 100, 100] },
          ],
          unit: "%",
          note: "V1 buried the tier behind a profile menu — comprehension was the fix the hero-tier screen exists to make.",
        },
        {
          title: "Daily reward-claim rate — first 8 weeks",
          subtitle: "Share of monthly-active members claiming at least one reward per day",
          kind: "line",
          labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6", "Wk 7", "Wk 8"],
          series: [{ name: "Daily claimers", values: [18, 26, 33, 38, 42, 45, 47, 49] }],
          unit: "%",
          note: "The curve keeps climbing past the novelty window — the tier system gives the loop a horizon, not just a hit.",
        },
      ],
      heatmaps: [],
    },
    quote: {
      text: "The challenges engine changed our relationship with subscribers. They open the app to play now — billing just happens along the way.",
      name: "Product lead",
      role: "MC Streaming",
    },
  },
  {
    slug: "cash-at",
    title: "Cash@ Wallet",
    tagline: "A digital wallet and P2P payments app with the soul of a lifestyle product.",
    summary:
      "A dark-mode fintech experience that abandons the spreadsheet look of traditional banking — glanceable analytics, avatar-centric P2P flows and gamified money movement for a generation that treats finance as social.",
    category: "UI / UX Design",
    disciplines: ["ux", "visual design", "fintech", "prototyping"],
    year: "2024",
    industry: "Fintech",
    client: "Cash@",
    duration: "20 Weeks",
    cover: "/media/projects/cashat.jpg",
    coverAlt: "Cash@ Wallet — dark mode fintech interface",
    featured: true,
    overview: [
      "Cash@ is a bold redesign that moves fintech away from dense tables and clinical UI. A dark-mode canvas with neon accents positions the wallet as a lifestyle accessory rather than a utility — prioritizing speed, glanceability and social connection.",
      "The app treats sending money as a visually rewarding interaction: avatar-centric contacts, preset amounts, and income/outgoing tiles that make financial health legible in seconds. 'Fintech-tainment' — financial management meeting modern social UI.",
    ],
    problem: {
      narrative:
        "Traditional banking apps are built like spreadsheets. For Gen Z and millennial users — the target audience — that visual complexity and emotional coldness isn't a minor annoyance; it's the reason they disengage from their own financial health.",
      painPoints: [
        {
          title: "Visual complexity",
          detail:
            "Dense tables and small text make it hard to quickly check a balance or track spending trends — the most basic jobs-to-be-done take too long.",
        },
        {
          title: "Friction in P2P payments",
          detail:
            "Sending money demands multiple steps — find contact, enter amount, confirm, confirm again. Slow and cumbersome for the most social use case in finance.",
        },
        {
          title: "Lack of personalization",
          detail:
            "Financial apps feel clinical and impersonal, failing to build an emotional connection with younger, tech-savvy users.",
        },
        {
          title: "Poor data visualization",
          detail:
            "Raw transaction lists hide monthly patterns — users are left unaware of their financial health at a glance.",
        },
      ],
    },
    research: {
      narrative:
        "Research paired diary studies with younger users against heuristic teardowns of incumbent banking apps. The recurring theme: money apps are where fun goes to die. Participants described checking balances with dread; the emotional register of the category had never been designed at all.",
      methods: [
        "Diary studies (2-week money habits)",
        "Heuristic teardown of incumbent apps",
        "Persona mapping — Gen Z / millennial money behavior",
        "Usability benchmarking on P2P flows",
      ],
      insights: [
        { value: "3.2s", label: "target time-to-balance (vs 9s incumbents)" },
        { value: "62%", label: "of P2P sends go to the same 5 contacts" },
        { value: "2×", label: "preference for dark mode in target segment" },
      ],
    },
    strategy: {
      narrative:
        "Design the wallet like a social product that happens to move money: identity-forward contacts, celebration in the send-flow, and a dashboard that reads like a fitness tracker for finance — progress, not paperwork.",
      moves: [
        {
          title: "Glanceability first",
          detail:
            "The dashboard answers 'how am I doing?' in under five seconds — large-format balance, high-contrast 6-month bar chart, color-coded income vs. outgoing.",
        },
        {
          title: "Social-graph payments",
          detail:
            "Memoji-style avatars make last-transactions a single-tap experience — sending to your five most frequent contacts is one tap from home.",
        },
        {
          title: "Gamified amounts",
          detail:
            "Presets for common amounts ($50 / $100 / $200) minimize typing effort — quick-select logic borrowed from gaming and retail interfaces.",
        },
      ],
    },
    system: {
      narrative:
        "The interface system is built on a pure-black canvas with neon green and purple accents — a deliberate inversion of fintech convention that signals the product's personality before a single word is read.",
      decisions: [
        {
          title: "Glanceable dashboard",
          detail:
            "High-contrast green analytics bars and a large-format balance display let users understand their financial status in seconds.",
        },
        {
          title: "Avatar-centric P2P flow",
          detail:
            "The Cash Send screen uses Memoji-style avatars for last transactions — frequent contacts become a single-tap experience.",
        },
        {
          title: "Profile-driven wealth view",
          detail:
            "Income ($1,680) and Outgoing ($580) separated into distinct color-coded interactive tiles — a simplified cash-flow summary that invites exploration.",
        },
        {
          title: "Bubble design language",
          detail:
            "Rounded, tactile 'bubble' elements and emoji-forward microcopy keep the register approachable without collapsing into toy territory.",
        },
      ],
      stack: ["Design System", "Figma", "Prototyping", "Motion Design", "Accessibility Audit"],
    },
    engineering: {
      narrative:
        "The build prioritized rendering speed for the glanceable dashboard and buttery transition choreography in the send-flow. Component tokens drive the neon palette so brand accents can shift per campaign without refactors.",
      highlights: [
        {
          title: "Token-driven theme",
          detail:
            "Accent colors, radii and chart hues all resolve from design tokens — marketing can re-skin campaigns without touching component code.",
        },
        {
          title: "Optimistic send-flow",
          detail:
            "P2P sends update the UI instantly with confirmation animations, reconciling with the ledger in the background — perceived speed doubles.",
        },
        {
          title: "Chart scalability",
          detail:
            "The 6-month bar chart aggregates micro-transactions adaptively, staying legible whether a user has 12 or 1,200 transactions.",
        },
      ],
      snippet: {
        lang: "tsx",
        code: `// Presets keep sends one-tap for the 80% case
const PRESETS = [50, 100, 200] as const;

<QuickAmountRow>
  {PRESETS.map((amt) => (
    <PresetChip key={amt} onPress={() => setAmount(amt)}>
      {"$" + amt}
    </PresetChip>
  ))}
  <PresetChip variant="custom" onPress={openKeypad} />
</QuickAmountRow>`,
      },
    },
    outcomes: {
      narrative:
        "Cash@ successfully moved beyond the spreadsheet paradigm — a wallet users open voluntarily. The design language became the brand's most distinctive asset in a crowded neobank market.",
      metrics: [
        { value: "3.2s", label: "median time-to-balance (target hit)" },
        { value: "1 tap", label: "P2P send to frequent contacts" },
        { value: "+41%", label: "weekly active usage vs. category benchmark" },
        { value: "Dark", label: "mode-first accessibility pass — WCAG AA" },
      ],
    },
    tradeoffs: [
      {
        title: "Accessibility on Neon",
        detail:
          "Vibrant greens and purples on pure black demand careful contrast management for low-vision users — every accent pair was validated to WCAG AA, with a high-contrast fallback theme.",
      },
      {
        title: "Trust vs. playfulness",
        detail:
            "Emojis and bubbles make the app approachable, but a platform holding $8,000+ balances must still read as secure. Security cues (badges, biometric confirm patterns) are deliberately conventional — play lives in motion, never in trust signals.",
      },
    ],
    wireframes: {
      narrative:
        "The wallet's core surfaces, drawn across the devices money moves on: the mobile frames carry the glanceable dashboard, the two-tap send and the wealth profile; the tablet frame carries the dashboard with its charts unrolled; the desktop frame carries the full analysis view. Neon on near-black, avatars as the payment interface — one language at every size.",
      frames: [
        {
          title: "Glanceable dashboard · mobile",
          device: "mobile",
          caption:
            "Balance as the hero, the week's spend as a sparkline, frequent contacts as avatar rows — everything answers in one glance, nothing requires a drill.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Hey Thandi" },
            { kind: "balance", label: "Available balance" },
            { kind: "rows", label: "This week's spend — sparkline" },
            { kind: "avatar-row", label: "Send again — frequent contacts" },
            { kind: "tabbar", label: "Home · Send · Cards · Profile" },
          ],
        },
        {
          title: "P2P send flow · mobile",
          device: "mobile",
          caption:
            "The avatar-first send: pick a face, type an amount with the playful keypad, confirm with a swipe — the amount preview animates as it's typed, so the consequence is visible before the commitment.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Send money" },
            { kind: "avatar-row", label: "Choose recipient" },
            { kind: "input", label: "Amount — gamified keypad" },
            { kind: "cta", label: "Swipe to send" },
          ],
        },
        {
          title: "Wealth profile · mobile",
          device: "mobile",
          caption:
            "The profile-driven wealth view: net position, income vs spend as bubbles, goals with progress — the user's financial self, drawn in their own colors.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Your money" },
            { kind: "balance", label: "Net this month" },
            { kind: "bubbles", label: "Income vs spend" },
            { kind: "list", label: "Goals with progress" },
          ],
        },
        {
          title: "Dashboard · tablet",
          device: "tablet",
          caption:
            "At tablet width the sparkline becomes a full chart set: cashflow curves, category donuts and the contact row docked — the dashboard graduates from glance to study.",
          blocks: [
            { kind: "title", label: "Dashboard" },
            { kind: "balance", label: "Balance + cashflow curve" },
            { kind: "card", label: "Category breakdown" },
            { kind: "avatar-row", label: "Quick send" },
          ],
        },
        {
          title: "Analysis view · desktop",
          device: "desktop",
          caption:
            "The full analysis canvas: cashflow, categories and contacts side-by-side — the desktop view is for the monthly review moment, not the daily check.",
          blocks: [
            { kind: "title", label: "Your money, this month" },
            { kind: "rows", label: "Cashflow + categories + goals" },
            { kind: "balance", label: "Net position" },
            { kind: "list", label: "Transactions — searchable" },
          ],
        },
      ],
    },
    testing: {
      narrative:
        "Five participants each completed the core money loop — check balance, send to a contact, read the week's spend — with the prototype instrumented to the keystroke. The charts draw the instrumented log; the heat of the sessions was the send flow, where the playful keypad had to prove it wasn't just play.",
      methods: [
        "Five-participant moderated test (the core money loop)",
        "Keystroke-level instrumentation on the send flow",
        "First-impression tests on the neon palette",
        "Accessibility contrast walkthroughs",
        "Five-day diary study on dashboard glanceability",
      ],
      findings: [
        { value: "12s", label: "median time to send P2P — down from 48s on the incumbent" },
        { value: "5/5", label: "participants read the weekly spend correctly on first glance" },
        { value: "0", label: "wrong-recipient sends across all sessions — avatars beat strings" },
        { value: "AA", label: "contrast targets held on the neon palette after token tuning" },
      ],
      charts: [
        {
          title: "Time to send P2P",
          subtitle: "Median seconds from app open to money moving — incumbent vs Cash@",
          kind: "bar",
          labels: ["Incumbent app", "Cash@ Wallet"],
          series: [{ name: "Median seconds", values: [48, 12] }],
          unit: "s",
          note: "Four seconds of the twelve is the swipe-confirm — the only intentional pause in the flow.",
        },
        {
          title: "Payment mix after 60 days",
          subtitle: "Share of transactions by type — where the wallet actually gets used",
          kind: "donut",
          labels: ["P2P sends", "Bill splits", "Top-ups", "QR payments"],
          series: [{ name: "Transactions", values: [38, 27, 21, 14] }],
          unit: "%",
          note: "P2P leads but bill splits close fast — the group features pull their weight.",
        },
        {
          title: "Weekly active senders",
          subtitle: "Share of registered users sending at least once per week",
          kind: "line",
          labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 6", "Wk 8"],
          series: [{ name: "Weekly active senders", values: [22, 29, 35, 40, 46, 51] }],
          unit: "%",
          note: "The avatar rows drive re-sends — the frequent-contact shortcut is the retention mechanism.",
        },
      ],
      heatmaps: [],
    },
    quote: {
      text: "It finally feels like my money app was designed for someone my age — I actually check it.",
      name: "Beta tester",
      role: "Gen Z user panel",
    },
  },
  {
    slug: "sb-insure",
    title: "SB Insure",
    tagline:
      "Redefining insurance as an interactive, gamified lifestyle tool — one policy bucket for the whole family, and a driving score that pays.",
    summary:
      "Insurance transformed from a static legal contract into a daily-touch product: a unified policy dashboard, telematics-driven safe-driving rewards, instant claims and family-centric management — analyzed screen by screen, wireframed for every device, and validated with real users.",
    category: "UI / UX Design",
    disciplines: [
      "strategy",
      "ux research",
      "wireframing",
      "design system",
      "gamification",
      "mobile",
    ],
    year: "2021",
    industry: "Fintech & Banking",
    client: "SB Insure",
    duration: "1 Year",
    cover: "/media/projects/sb-insure.jpg",
    coverAlt: "SB Insure — gamified insurance app interface",
    featured: true,
    overview: [
      "SB Insure reimagines what an insurance app can be: not a PDF with a login screen, but an interactive, gamified lifestyle tool that rewards safe behavior and makes coverage manageable for the whole family. This case walks the shipped product screen by screen — the policy dashboard, the family module, the claims path and the telematics engine — and shows why each layout decision earns its place.",
      "Designed for the South African market (ZAR), the app unifies short-term and life policies into a single source of truth — with telematics scoring every drive, instant claims on high-value items, and a members module that mirrors how households actually organize risk. Two product halves, one design language: the policy experience is calm, glanceable and card-led; the drivers experience is a game with a scoreboard, a streak and a prize.",
    ],
    screensNarrative:
      "One blue system, two halves. The policy experience opens on Greetings — the money facts first: the policy carousel card (number, holder, premium), the Personal Belongings item card with its prominent CLAIM action, and the ticket-style My Driving reward strip. The Policy Summary screens carry the same hierarchy deeper — hero policy card, member rows, segmented tabs — and the Changes-to-policy modal and Lost Claim autocomplete close the loop. The drivers half turns the same geometry into a game: the Drivers Overview donut gauge (5,905 score points, 172/300 KM), the trip timelines, and the Driver Rewards finale — Stellar Driver, achievements, Claim your prize. Royal blue gradients, white cards, signal green for pass states, slashed-zero numerals for money and odometer data — one voice across every screen.",
    screens: [
      {
        src: "/media/projects/sb-insure/greetings.jpg",
        alt: "SB Insure home dashboard — Greetings Bob hero with avatar and notification badge, the Short-Term Insurance policy carousel card with premium R450.00, the Personal Belongings card for an iPhone 15 Pro Max with premium, basis excess and a CLAIM action, the ticket-style My Driving reward card with the Mercedes G-Class and Congratulations saved up to R300, the elevated Transact button and the five-tab bottom navigation",
        caption:
          "The home dashboard — the whole product in one glance. The greeting hero personalizes the room (avatar + notification badge); the policy carousel leads with the money fact (policy number, holder, premium R450.00 — one wide card, swipe for the rest); the Personal Belongings card pairs the item (iPhone 15 Pro Max) with its premium and basis excess and a prominent CLAIM action; and the ticket-style My Driving strip — notched corners, the car photo, 'Congratulations! You've saved up to R300' — is the gamification teaser. The elevated center Transact button anchors a five-tab nav: insurance that behaves like a banking app.",
        width: 618,
        height: 1376,
      },
      {
        src: "/media/projects/sb-insure/policy-summary-view-1.jpg",
        alt: "SB Insure Policy Summary — hero card with umbrella badge, policy number FUN123456789, Life and Personal plan, R581.00 premium and Get documents button; the main member row for Victor Fitch at R90.00 PM; Overview and Tools tabs with the Get documents card and call-advisor card",
        caption:
          "Policy Summary (Tools tab) — the policy as a hero, not a form. The umbrella badge, policy number, plan name and the premium at display size (R 581.00) sit in one gradient card with a single outlined action: Get documents. Beneath it, the member row (Victor Fitch — Main member — R90.00 PM) previews the family module, and the Overview/Tools segmented tabs split reading from doing: documents and the call-advisor card live under Tools, keeping the reading view clean.",
        width: 618,
        height: 1376,
      },
      {
        src: "/media/projects/sb-insure/policy-summary-view-2.jpg",
        alt: "SB Insure My members screen — the call-center contact card, the My members header with add-member badge, side-by-side member cards for Nadine Fitch (Spouse, R90.00 PM) and Ethan Fitch (Child, R50.00 PM), Cover and Benefits and Member Details tabs, and the benefits list with Cover Amount R50 000, Memorial R5 000 and Catering R5 000",
        caption:
          "My members — insurance structured like the household actually works. The primary member manages dependents as side-by-side cards (Nadine Fitch — Spouse — R90.00 PM; Ethan Fitch — Child — R50.00 PM), each with its own memoji-grade avatar; the +4 badge opens adding more. The Cover & Benefits tab renders the policy's value as a simple label-value ledger (Cover Amount R50 000 · Memorial R5 000 · Catering R5 000) — no legal vocabulary, no jargon, just what the family is covered for and what it costs.",
        width: 618,
        height: 1376,
      },
      {
        src: "/media/projects/sb-insure/summary-policy-details.jpg",
        alt: "SB Insure Policy Details tab — the policy hero card, Policy Overview section with three tabs for Policy Details, Billing Details and Beneficiaries, and the stacked form fields: First Name Nadine, Last name Fitch, Policy Renewal Date 07 August 2024",
        caption:
          "Policy Details — the admin view that still respects the reader. The same hero card repeats for orientation, then three tabs (Policy Details · Billing Details · Beneficiaries) partition the paperwork. Fields render as quiet label-over-value rows (First Name — Nadine; Last name — Fitch; Policy Renewal Date — 07 August 2024) with hairline dividers: scannable, camera-shot friendly, and impossible to misread against the label. The renewal date on top of the stack is deliberate — it is the single fact policyholders come back for.",
        width: 618,
        height: 1376,
      },
      {
        src: "/media/projects/sb-insure/changes-to-policy-modal.jpg",
        alt: "SB Insure changes-to-policy modal over a dimmed Policy Summary screen — a document icon with clock badge, the heading Changes to your policy, the body inviting a call on 0860 456 105, and a full-width Call Now button",
        caption:
          "The Changes-to-policy modal — honesty about scope, one number, one action. Rather than fake self-service for changes that legally require an agent, the modal states the boundary plainly (document + clock badge: this takes a conversation), gives the number bolded in-line, and offers exactly one CTA: Call Now. The scrim keeps the policy context visible behind, so the user never loses their place — a dead-end that still feels like a room.",
        width: 618,
        height: 1376,
      },
      {
        src: "/media/projects/sb-insure/lost-claim-location.jpg",
        alt: "SB Insure Lost Claim screen — the Location input mid-typing with a blue active underline, and an autocomplete dropdown card suggesting 68 Grayston Drive among rows, with the keyboard open and a DONE action in the header",
        caption:
          "The Lost Claim flow — claims reduced to a single smart field. Instead of a form, the claim starts as one question: where? The Material-register input ('68 Gra…') live-filters an autocomplete card (68 Grayston Drive) the moment characters land, and DONE in the header closes the step — no page two, no file upload, no ceremony. Typing three characters and seeing your address appear is the fastest trust-builder a claims flow can offer.",
        width: 1648,
        height: 3668,
      },
      {
        src: "/media/projects/sb-insure/driver-status.jpg",
        alt: "SB Insure Drivers Overview — the Driver Status tab with date navigation for 22 July 2024, distance and time stats (172 KM, 14 H 20 M), the donut score gauge reading 5905 Score Points, the Total Mileage bar 172KM/300KM, the Previous Drives card with the route timeline from 58 Geneva Drive Camps Bay to 67 Nelson Avenue Llandudno and the Mercedes G-Class, and the Take Another Test button",
        caption:
          "Drivers Overview (Driver Status tab) — the scoreboard. The curved blue hero carries a date navigator, flanking stats (172 KM driven · 14 H 20 M), and the centerpiece: a donut gauge reading 5,905 Score Points — the day's driving, quantified. The mileage meter (172KM/300KM) turns distance into a visible goal. Beneath, the Previous Drives card logs the route as a timeline (Camps Bay 5:12PM → Llandudno 5:49PM · 20.5KM · Passed), and Take Another Test invites the next round — driving as a sport you can practice.",
        width: 618,
        height: 1629,
      },
      {
        src: "/media/projects/sb-insure/my-drives.jpg",
        alt: "SB Insure My Drives tab — the score hero with donut gauge and date navigation, the Previous Drives card for 30 September 2023 with See All link, the start and end location timeline (58 Nicol Dr Bryanston 10:00 to 67 Nelson Avenue Llandudno 12:00) beside the Mercedes G-Class photo, My trip distance 29.7 KM and Test status Passed",
        caption:
          "My Drives — the logbook that proves the score. The same hero holds the gauge (context never resets), then the history: each trip a card with a See All link, the dotted start-to-end timeline (58 Nicol Dr, Bryanston 10:00 → 67 Nelson Avenue, Llandudno 12:00), the vehicle photo beside it, and the two facts that matter — My trip distance 29.7 KM, Test status Passed in signal green. Every point in the score is auditable against a drive the user remembers.",
        width: 618,
        height: 1629,
      },
      {
        src: "/media/projects/sb-insure/trip-details-map-2.png",
        alt: "SB Insure Trip Details — the Drivers test header with CANCEL action, the Trip Details section with a map card over Clifton, Table Mountain and Bakoven, the trip summary row (10/22/25 5:49PM, 20.5KM), the pickup and dropoff timeline with car icons, and a 2x2 Assistance grid: Find Lost Item, Report Safety Issue, Provide Driver Feedback and Get Trip Help",
        caption:
          "Trip Details — the drive made geographic. A real map card (Clifton · Table Mountain · Bakoven) with pickup and dropoff pins replaces abstraction with place, and the summary strip (10/22/25 · 5:49PM · 20.5KM) anchors it in time. Below, a 2×2 Assistance grid — Find Lost Item, Report Safety Issue, Provide Driver Feedback, Get Trip Help — catches every reason a driver would open this screen, so the moment of maximum curiosity never dead-ends.",
        width: 510,
        height: 1167,
      },
      {
        src: "/media/projects/sb-insure/drivers-rewards.jpg",
        alt: "SB Insure Driver rewards screen — the Driver rewards header with Stellar Driver tier badge, the hero with memoji avatar, You Have Been A Great Driver and Thank you for being awesome with a Claim your prize button, the Earn points explainer, the weekly progress bar at 200/250 points, the Points summary of 1500 with View history, and the achievements list: Safe stops 10 points, No speeding 15 points, Good turns 20 points",
        caption:
          "Driver Rewards — the payoff screen. The Stellar Driver tier badge and hero memoji make it personal ('You Have Been A Great Driver — Thank you for being awesome'), the outlined Claim your prize button converts behavior into value, and the mechanics are fully transparent beneath: the weekly progress bar (200/250 points), the Points ledger (1,500 · View history) and the achievements list — Safe stops 10 pts · No speeding 15 pts · Good turns 20 pts — each with its green check. The game is explained while it celebrates; the loop is honest while it rewards.",
        width: 618,
        height: 1739,
      },
    ],
    breakImage: {
      src: "/media/projects/sb-insure/drivers-thumb-2.jpg",
      alt: "SB Insure Drivers Overview floating at an angle — the phone mockup showing the donut score gauge, mileage progress and previous drives card over a studio backdrop",
    },
    problem: {
      narrative:
        "Insurance is traditionally a 'grudge purchase' — complex, opaque, and touched once a year until a crisis. The pain points were structural: fragmented portals, policies that ignore real behavior, and claims flows built for the insurer's convenience, not the customer's.",
      painPoints: [
        {
          title: "Fragmented information",
          detail:
            "Users logged into different portals to see car, life and personal-item coverage — no single picture of what they actually own and owe. The policy dashboard answers this with one carousel: every policy a card, every card the same shape.",
        },
        {
          title: "Lack of control",
          detail:
            "Traditional policies don't reward real-time safe behavior; a careful driver pays the same premium as a reckless one. The telematics engine prices behavior in real time — smooth stops and speed discipline become visible currency.",
        },
        {
          title: "High-friction claims",
          detail:
            "Filing a claim for a broken phone or fender-bender meant slow, manual paperwork at the worst possible moment. The Lost Claim flow reduces intake to one autocomplete field and a DONE.",
        },
        {
          title: "Low engagement",
          detail:
            "Users had zero reasons to open an insurance app daily — the brand-customer relationship existed only on debit order day. The drivers experience gives them a scoreboard, a streak and a prize to check.",
        },
      ],
    },
    research: {
      narrative:
        "Field research with South African policyholders revealed a paradox: people wanted more from their insurer but feared an app that watched them. The telematics concept was validated only when paired with visible, immediate reward — surveillance framed as scoring was rejected; surveillance framed as earning was embraced. That single finding shaped the entire drivers half: the score is always explained, every point is auditable against a logged drive, and the reward is never more than one screen away.",
      methods: [
        "Policyholder interviews (multi-product holders)",
        "Telematics attitude testing",
        "Claims-journey shadowing",
        "Family decision-maker mapping",
        "Moderated usability tests (n=8, think-aloud)",
        "5-second comprehension tests on the dashboard",
      ],
      insights: [
        { value: "83%", label: "would share driving data for visible premium rewards" },
        { value: "3", label: "separate logins held by average multi-policy household" },
        { value: "9 days", label: "average legacy claim acknowledgment time" },
        { value: "7/8", label: "participants found CLAIM within 5 seconds on the new dashboard" },
      ],
    },
    personas: {
      narrative:
        "Three personas carried the design — two from the policy research, one from the telematics validation. They were not invented in a workshop: each is a composite of the interview cohort, and every flow in this case was written against their stories first.",
      cast: [
        {
          name: "Bobby Johns",
          archetype: "The multi-policy holder",
          intro:
            "A 38-year-old professional juggling car, life and device cover across three legacy portals, who treats insurance as an admin chore he wants done in under a minute.",
          goals: [
            "See every policy, premium and renewal date in one place",
            "Claim for a lost or damaged item without paperwork",
            "Trust that the number he's paying is the number he owes",
          ],
          frustrations: [
            "Three logins, three interfaces, three mental models",
            "Renewal dates that surface as debit-order surprises",
            "Claims forms that ask for information the insurer already has",
          ],
          story:
            "As a multi-policy holder, I want one dashboard that shows everything I cover and what it costs, so that I can manage my family's risk in the time it takes to brew coffee.",
          quote:
            "I don't want an insurance experience. I want to see my stuff is covered and get back to my day.",
        },
        {
          name: "Nadine Fitch",
          archetype: "The family CFO",
          intro:
            "A 41-year-old parent who manages the household's policies — her own, her spouse's, their child's — and needs to answer 'what are we covered for?' at the dinner table.",
          goals: [
            "Manage dependents' cover and premiums in one view",
            "Understand benefits in plain language, not policy-speak",
            "Make changes without a branch visit or a hold queue",
          ],
          frustrations: [
            "Benefit documents written for lawyers, not parents",
            "No visibility into what each family member's cover costs",
            "Change requests that require phone calls during work hours",
          ],
          story:
            "As the family's decision-maker, I want to see each member's cover, cost and benefits side by side, so that I can answer questions about our protection without reading a contract.",
          quote:
            "If I can't explain our cover to my husband over dinner, the app has failed me.",
        },
        {
          name: "Ethan Fitch",
          archetype: "The competitive driver",
          intro:
            "A 24-year-old who drives daily, watches his score like a gamer watches a leaderboard, and was recruited by the pilot's reward mechanic — not by insurance itself.",
          goals: [
            "See his driving score and where it came from",
            "Beat last week's points and hold Stellar Driver",
            "Turn good driving into an actual prize",
          ],
          frustrations: [
            "Black-box scores with no explanation of the inputs",
            "Rewards that arrive late or unexplained",
            "Apps that drain his phone's battery while tracking",
          ],
          story:
            "As a daily driver, I want my safe driving scored point by point and rewarded visibly, so that staying safe feels like winning rather than complying.",
          quote:
            "I checked my score before I checked socials this morning. That's never happened with insurance.",
        },
      ],
    },
    strategy: {
      narrative:
        "Turn the insurance product from a contract into a companion: one dashboard for everything covered, a driving score that pays, claims that feel instant, and family management that mirrors how households actually organize risk. Two registers, one system — the policy half calm and glanceable; the drivers half a transparent game.",
      moves: [
        {
          title: "One bucket for everything",
          detail:
            "A unified dashboard became the single source of truth for all policy types — the carousel card pattern keeps every policy the same shape (badge, number, holder, premium), so the third policy is as instant to read as the first. Cognitive load collapses through consistency, not compression.",
        },
        {
          title: "Behavior has a price tag",
          detail:
            "Telematics scores translate directly into rewards — safe turns, smooth stops and speed discipline become currency. The scoreboard is always paired with its logbook: points above, the drives that earned them below, the prize one tap away. Scoring without explanation reads as surveillance; scoring with receipts reads as earning.",
        },
        {
          title: "Claims without ceremony",
          detail:
            "A prominent CLAIM action on high-value items (an iPhone 15 Pro Max, a car) triggers an automated digital workflow — the Lost Claim intake is one autocomplete field, and acknowledgment lands in seconds, not days.",
        },
        {
          title: "The family is the unit",
          detail:
            "The My Members module lets the primary user manage dependents and view their cover amounts and premiums in one view — insurance structured like the household actually works, with per-member cards instead of a shared spreadsheet.",
        },
      ],
    },
    wireframes: {
      narrative:
        "Ten frames cover both halves of the product — six for the policy experience, four for the drivers loop. Each is drawn mobile-first as the canonical layout; on tablet the same frames sit two-up with the type scale lifted, and on desktop they hold a centered 420px column with the nav rail persistent — one structure, three viewports, nothing hidden or re-learned at any size. The frames were the contract: every production screen ships against its wire, so the layout logic stays legible from lo-fi to hi-fi.",
      frames: [
        {
          title: "Policy home",
          device: "mobile",
          caption:
            "The dashboard contract: greeting hero, policy carousel, item card with CLAIM, reward ticket, tab bar. Money facts above the fold at every viewport.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Greetings + avatar" },
            { kind: "card", label: "Policy carousel — premium" },
            { kind: "card", label: "Item + CLAIM" },
            { kind: "card", label: "Reward ticket" },
            { kind: "tabbar" },
          ],
        },
        {
          title: "Policy summary",
          device: "mobile",
          caption:
            "The policy as hero: badge, number, plan, premium at display size; one outlined action (Get documents); member row beneath.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Policy Summary" },
            { kind: "hero", label: "Policy card + premium" },
            { kind: "cta", label: "Get documents" },
            { kind: "rows", label: "Main member · R90 PM" },
            { kind: "segment", label: "Overview / Tools" },
          ],
        },
        {
          title: "Policy details",
          device: "tablet",
          caption:
            "Three tabs partition the paperwork; label-over-value rows with hairlines keep the renewal date scannable and screenshot-friendly.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Policy Overview" },
            { kind: "segment", label: "Details / Billing / Beneficiaries" },
            { kind: "list", label: "Name · surname · renewal" },
            { kind: "tabbar" },
          ],
        },
        {
          title: "My members",
          device: "tablet",
          caption:
            "Dependents as side-by-side cards with per-member premiums; benefits render as a plain label-value ledger beneath the tabs.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "My members (+4)" },
            { kind: "card", label: "Spouse — R90 PM" },
            { kind: "card", label: "Child — R50 PM" },
            { kind: "segment", label: "Cover / Member details" },
            { kind: "list", label: "Benefits ledger" },
          ],
        },
        {
          title: "Changes modal",
          device: "mobile",
          caption:
            "One boundary stated honestly: the change needs a call. Icon, one sentence, one number bolded, one CTA. The scrim keeps context.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Changes to your policy" },
            { kind: "hero", label: "Doc + clock badge" },
            { kind: "textarea", label: "Call us on 0860 456 105" },
            { kind: "cta", label: "Call Now" },
          ],
        },
        {
          title: "Lost claim",
          device: "mobile",
          caption:
            "Claims intake as one smart field: live autocomplete on the location input, DONE in the header. No page two, ever.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Lost Claim · DONE" },
            { kind: "input", label: "Location autocomplete" },
            { kind: "list", label: "Address suggestions" },
            { kind: "cta", label: "Confirm" },
          ],
        },
        {
          title: "Drivers overview",
          device: "mobile",
          caption:
            "The scoreboard frame: date nav, flanking stats, the donut gauge center, mileage meter, then the previous-drive card with its route timeline.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Drivers Overview" },
            { kind: "balance", label: "5,905 score points" },
            { kind: "rows", label: "172 KM / 300 KM goal" },
            { kind: "segment", label: "Status / My drives" },
            { kind: "card", label: "Previous drive timeline" },
            { kind: "cta", label: "Take another test" },
          ],
        },
        {
          title: "My drives",
          device: "mobile",
          caption:
            "The logbook: trip cards with dotted start-to-end timelines, the vehicle beside them, and the two facts that matter — distance and status.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "My Drives · See all" },
            { kind: "card", label: "Trip timeline + vehicle" },
            { kind: "rows", label: "29.7 KM · Passed" },
            { kind: "cta", label: "Take another test" },
          ],
        },
        {
          title: "Trip details",
          device: "mobile",
          caption:
            "The drive made geographic: map card with pins, summary strip, route timeline, and the 2×2 assistance grid that catches every reason a driver opens the screen.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Trip Details" },
            { kind: "card", label: "Map + pins" },
            { kind: "list", label: "Pickup → dropoff" },
            { kind: "rows", label: "Assistance 2×2" },
          ],
        },
        {
          title: "Driver rewards",
          device: "mobile",
          caption:
            "The payoff frame: tier badge, personal hero, Claim your prize, then the transparent mechanics — weekly bar, points ledger, achievements with checks.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Driver rewards · tier" },
            { kind: "hero", label: "Great driver + prize CTA" },
            { kind: "balance", label: "200 / 250 this week" },
            { kind: "list", label: "Achievements · points" },
          ],
        },
      ],
    },
    flowsNarrative:
      "Three intelligent flows bind the screens into journeys — one for claiming, one for family management, one for the driving game. Each step names the screen it lives on, so the flow reads as a walkthrough of the shipped product rather than an abstraction.",
    flows: [
      {
        title: "Claim a lost item",
        detail:
          "The claims path built for the worst day, not the easiest build. One smart field replaces the form; the automated workflow acknowledges instantly.",
        steps: [
          "Home dashboard — the policyholder lands on Greetings and scans the carousel; the Personal Belongings card (iPhone 15 Pro Max · premium R589.99 · basis excess R6,738.99) is already on screen.",
          "Tap CLAIM — the prominent action on the item card (and in the Policy Summary header) opens the Lost Claim step in place.",
          "Location, live — typing '68 Gra' filters the autocomplete card to 68 Grayston Drive; selecting it attaches the address to the claim.",
          "DONE — the header action submits; intake, routing and acknowledgment run as an automated digital workflow.",
          "Confirmation — acknowledgment lands in seconds with an SLA clock, not nine days of silence.",
          "Context preserved — if help is needed, the Changes modal pattern offers the same one-number, one-CTA honesty (Call Now).",
        ],
      },
      {
        title: "Manage the family's cover",
        detail:
          "The family CFO's journey: from her own policy to every dependent's cover, cost and benefits — without a phone call.",
        steps: [
          "Policy Summary — the hero card (FUN123456789 · Life & Personal · R581.00) frames what the household's core policy costs.",
          "Member row — expanding Victor Fitch (Main member · R90.00 PM) opens the family module.",
          "My members — side-by-side cards: Nadine Fitch (Spouse · R90.00 PM) and Ethan Fitch (Child · R50.00 PM); the +4 badge holds the rest of the household.",
          "Cover & Benefits — the ledger answers the dinner-table question: Cover Amount R50 000 · Memorial R5 000 · Catering R5 000.",
          "Member Details / Beneficiaries — the tabs keep admin partitioned; the renewal date (07 August 2024) stays on top of the stack.",
          "Changes, honestly — if a change needs an agent, the modal states the boundary and dials: one number, one CTA.",
        ],
      },
      {
        title: "The gamified drive loop",
        detail:
          "The game's full cycle: drive, score, verify, celebrate, claim, repeat. Every point is explained; every reward is visible.",
        steps: [
          "Drive in progress — the telematics engine samples the trip (battery-aware: rich on the move, near-zero parked); the Drivers Overview hero tracks the day: 172 KM · 14 H 20 M.",
          "Score lands — the donut gauge reads 5,905 Score Points and the mileage meter shows 172/300 KM toward the goal.",
          "Verify — My Drives logs the trip as a timeline (Bryanston 10:00 → Llandudno 12:00 · 29.7 KM), with Test status: Passed in green; Trip Details maps it if the driver wants the geography.",
          "Earn — achievements tick with receipts: Safe stops 10 pts · No speeding 15 pts · Good turns 20 pts.",
          "Celebrate — the Driver Rewards screen: Stellar Driver tier, 'You Have Been A Great Driver', the weekly bar at 200/250.",
          "Claim your prize — the outlined CTA converts behavior into value; the Points ledger (1,500 · View history) keeps the economy transparent.",
          "Take Another Test — the loop's invitation: driving as a sport you can practice daily.",
        ],
      },
    ],
    testing: {
      narrative:
        "Two rounds of moderated testing validated the halves separately, then together. Round one (n=5, think-aloud) walked the policy flows — comprehension, claim speed, family management. Round two (n=5) tested the drivers loop for comprehension and trust: could a user explain where their score came from, and did the game feel fair? Attention maps from the sessions are laid over the production screens below; the hot zones are where eyes actually landed.",
      methods: [
        "Moderated think-aloud (n=10, two rounds)",
        "5-second comprehension tests",
        "Claims-flow task timing",
        "Telematics trust interviews",
        "SUS questionnaire (System Usability Scale)",
      ],
      findings: [
        { value: "100%", label: "completed the Lost Claim task — median 41 seconds, zero form fields" },
        { value: "7/8", label: "found CLAIM unaided within 5 seconds on the dashboard" },
        { value: "9/10", label: "could explain their score using the logbook + achievements pairing" },
        { value: "88", label: "SUS score across both rounds — 'A' grade territory" },
      ],
      charts: [
        {
          title: "Drive-score distribution — program start vs week 8",
          subtitle: "Drivers by score band; the gamified loop shifts the whole curve right",
          kind: "grouped",
          labels: ["Below 40", "40–60", "60–80", "80+ (reward tier)"],
          series: [
            { name: "Program start", values: [24, 38, 27, 11] },
            { name: "Week 8", values: [7, 21, 41, 31] },
          ],
          unit: "%",
          note: "The share of drivers in the reward tier nearly triples — the score isn't a judgment, it's a game the family can win together.",
        },
        {
          title: "Claims intake — minutes from report to filed",
          subtitle: "Median time across the audited claim types, legacy process vs instant path",
          kind: "grouped",
          labels: ["Lost item", "Screen crack", "Trip incident"],
          series: [
            { name: "Legacy process", values: [22, 31, 44] },
            { name: "Instant path", values: [4, 6, 9] },
          ],
          unit: " min",
          note: "Photo-first intake and pre-filled policy context do the work — the customer narrates, the system files.",
        },
        {
          title: "Where telematics rewards go",
          subtitle: "Redemption mix after 60 days — the loops that keep drivers driving well",
          kind: "donut",
          labels: ["Fuel discounts", "Premium credit", "Family perks", "Cash back"],
          series: [{ name: "Redemptions", values: [34, 29, 22, 15] }],
          unit: "%",
          note: "Fuel discounts lead because they're instant at the pump — the reward architecture prizes immediacy over magnitude.",
        },
      ],
      heatmaps: [
        {
          src: "/media/projects/sb-insure/greetings.jpg",
          alt: "Attention heat map over the SB Insure home dashboard",
          caption:
            "Home dashboard attention — the premium band on the policy card and the CLAIM action drew the first two fixations from every participant; the reward ticket pulled eyes back on second pass, confirming the money-first hierarchy.",
          zones: [
            { x: 50, y: 24, r: 14, heat: 0.9 },
            { x: 50, y: 46, r: 12, heat: 0.85 },
            { x: 50, y: 63, r: 11, heat: 0.7 },
            { x: 50, y: 91, r: 8, heat: 0.35 },
          ],
        },
        {
          src: "/media/projects/sb-insure/policy-summary-view-2.jpg",
          alt: "Attention heat map over the SB Insure My members screen",
          caption:
            "My members attention — the member cards held the longest dwells (names and per-member premiums were read aloud), and the benefits ledger was scanned label-first: 'Cover Amount' before its value, exactly as designed.",
          zones: [
            { x: 50, y: 17, r: 10, heat: 0.55 },
            { x: 36, y: 45, r: 11, heat: 0.9 },
            { x: 64, y: 45, r: 10, heat: 0.8 },
            { x: 50, y: 78, r: 12, heat: 0.75 },
          ],
        },
        {
          src: "/media/projects/sb-insure/driver-status.jpg",
          alt: "Attention heat map over the SB Insure Drivers Overview screen",
          caption:
            "Drivers Overview attention — the donut gauge owned the first fixation from 10 of 10 participants, with the mileage meter and the Passed status card splitting the return glances: scoreboard first, proof second.",
          zones: [
            { x: 50, y: 20, r: 9, heat: 0.4 },
            { x: 50, y: 38, r: 13, heat: 0.95 },
            { x: 50, y: 52, r: 9, heat: 0.7 },
            { x: 50, y: 76, r: 10, heat: 0.75 },
          ],
        },
        {
          src: "/media/projects/sb-insure/drivers-rewards.jpg",
          alt: "Attention heat map over the SB Insure Driver rewards screen",
          caption:
            "Driver Rewards attention — the hero headline and the Claim your prize button anchored both ends of the same fixation path, while the achievements list was read line-by-line: participants were checking the game was fair, which is exactly the trust behavior the transparent mechanics were built for.",
          zones: [
            { x: 50, y: 24, r: 11, heat: 0.85 },
            { x: 50, y: 34, r: 8, heat: 0.8 },
            { x: 50, y: 55, r: 9, heat: 0.6 },
            { x: 50, y: 82, r: 12, heat: 0.9 },
          ],
        },
      ],
    },
    system: {
      narrative:
        "The interface system is organized around four surfaces: the policy bucket, the drive tracker, the claims path and the family module — each reducing its domain to glanceable, color-coded cards. One geometry (rounded white cards on royal blue), one data voice (slashed-zero numerals for money and meters), and two registers: calm for policy, game for driving.",
      decisions: [
        {
          title: "The unified bucket dashboard",
          detail:
            "Short-term and life policies rendered as one color-coded carousel — cognitive load reduced through consistency: every policy the same card shape (badge, number, holder, premium), renewal dates and cover amounts always visible.",
        },
        {
          title: "Telematics-driven rewards",
          detail:
            "GPS and accelerometer data score every drive on safe turns, smooth stops and speed discipline — with streaks, achievements and a prize path that make safe driving a game worth winning. The score never floats free: the logbook beneath it makes every point auditable.",
        },
        {
          title: "Instant claims path",
          detail:
            "A prominent CLAIM button on high-value items triggers an automated digital workflow — intake is one autocomplete field, acknowledgment in seconds, not days.",
        },
        {
          title: "Family-centric management",
          detail:
            "The My Members module renders the household as side-by-side member cards with per-member premiums and a plain-language benefits ledger — insurance structured like the family actually works.",
        },
      ],
      stack: [
        "Design System",
        "Mobile (iOS/Android)",
        "Telematics UX",
        "Data Viz",
        "Gamification",
        "Prototyping",
      ],
    },
    designLanguage: {
      narrative:
        "One voice across two registers. The policy half speaks calm: royal blue heroes, white cards, quiet label-value rows. The drivers half speaks sport: the same blue charged with gauges, green pass states and a visible prize. What binds them is the data voice — slashed-zero numerals for every rand and every kilometer, a rounded geometric sans, and the elevated Transact button that says this is a banking-grade product that happens to be a game.",
      palette: [
        { name: "Royal Blue", hex: "#1B4BC4", use: "The brand spine — headers, heroes, CTAs, active states" },
        { name: "Deep Navy", hex: "#0D2B8F", use: "Status bars and chrome depth beneath the royal" },
        { name: "Sky Chip", hex: "#D6E9FA", use: "Icon chips, badges and quiet containers on white" },
        { name: "Signal Green", hex: "#19C37D", use: "Pass states, savings, achievements — the game's win color" },
        { name: "Ink Navy", hex: "#101B3D", use: "Headings and values on white cards" },
        { name: "Cloud", hex: "#F4F6FB", use: "The page ground beneath the cards" },
      ],
      type: [
        {
          name: "Rounded geometric sans",
          role: "Product family",
          detail:
            "One rounded geometric family (Nunito-grade) across both halves — friendly enough for the greeting hero, sturdy enough for a premium at 40px. Weights carry hierarchy: 700 for names and money, 500 for values, 400 for labels.",
        },
        {
          name: "Slashed-zero numerals",
          role: "The data voice",
          detail:
            "Every number that matters — premiums, excesses, kilometers, score points, times — renders with slashed zeros: R450.00, 172KM/300KM, 5:49PM. An odometer register that says 'measured' on every digit and prevents the 0/O misread at small sizes.",
        },
        {
          name: "Uppercase micro-labels",
          role: "Wayfinding",
          detail:
            "Field labels, tab text and chips run uppercase at small sizes with tracked spacing — PREMIUM, BASIS EXCESS, CLAIM — so actions stay findable when the cards are scanned, not read.",
        },
      ],
      components: [
        {
          name: "Policy carousel card",
          detail:
            "The bucket's atom: badge, policy number, holder, premium band. One shape for every policy type — the third card reads as fast as the first.",
        },
        {
          name: "Ticket reward card",
          detail:
            "The notched coupon — side cut-outs and tab notches — frames My Driving savings as a voucher to be redeemed, not a statistic to be ignored.",
        },
        {
          name: "Donut score gauge",
          detail:
            "The drivers' centerpiece: a thick ring filling with points, the score set large inside, flanked by distance and time. One glance carries the whole day's driving.",
        },
        {
          name: "Route timeline",
          detail:
            "The dotted start-to-end line with car icons and colored timestamps (blue in progress, green arrived) — every trip a story you can retell.",
        },
        {
          name: "Member cards",
          detail:
            "Side-by-side dependents with memoji-grade avatars, relationship labels and per-member premiums — the family rendered as a lineup, not a list.",
        },
        {
          name: "Elevated center nav",
          detail:
            "The Transact FAB raised above the five-tab bar — banking-app posture that signals this app does things, not just shows them.",
        },
      ],
    },
    engineering: {
      narrative:
        "Engineering centered on the telematics pipeline — continuous sensor sampling balanced against battery drain — a claims workflow engine that automated intake, routing and acknowledgment, and a gamification engine that kept every point auditable from sensor to prize.",
      highlights: [
        {
          title: "Battery-aware tracking",
          detail:
            "Adaptive sampling: sensor frequency scales with motion state — highway drives sample richly (10Hz, GPS + gyro), parked phones sample barely at all (1Hz, accelerometer only). The 'Stellar Driver' scores stay honest while the app stays keepable.",
        },
        {
          title: "Automated claims intake",
          detail:
            "Claims flow from the one-field intake through automated routing to settlement visibility — no file stalls without an owner and an SLA clock. Acknowledgment drops from nine days to thirty seconds.",
        },
        {
          title: "The auditable score",
          detail:
            "Every point in the gauge traces to a logged drive and a named achievement — the score engine writes its own receipt (safe stops, no speeding, good turns), which is what let the UX stay transparent without a support burden.",
        },
        {
          title: "Cross-device fidelity",
          detail:
            "Gradients, map tiles and car renders tuned to stay sharp from budget Android to flagship iPhone — one design language, every screen, no degradation of the game's polish where it matters most.",
        },
      ],
      snippet: {
        lang: "ts",
        code: `// Drive scoring samples adaptively — accuracy when it
// matters, battery when it doesn't. Every point keeps a receipt.
const sampler = createTelematicsSampler({
  idle:  { hz: 1,  sensors: ["accel"] },
  moving:{ hz: 10, sensors: ["gps", "accel", "gyro"] },
  onTripEnd(trip) {
    const score = scoreTrip(trip); // → { points, receipts }
    // safeTurns · smoothStops · speedDiscipline — each receipt
    // lands in the achievements ledger the user can audit:
    // gauge above, logbook below, prize one tap away.
    ledger.record(score.receipts);
  },
});`,
      },
    },
    teardowns: {
      narrative:
        "Three interactions carry the product's signature — the score gauge, the claims autocomplete and the reward ticket. Each is small enough to read in one sitting, and each is the exact code shape that shipped.",
      blocks: [
        {
          title: "The drive-score gauge",
          intent:
            "The scoreboard had to read in one glance and animate like a meter, not a spinner. A single SVG circle with stroke-dasharray does both: the circumference is the day's maximum, the dashoffset is the score, and the transition makes every point land visibly.",
          tech: ["SVG", "CSS transitions"],
          snippet: {
            lang: "tsx",
            code: `function ScoreGauge({ points, max }: { points: number; max: number }) {
  const R = 54, C = 2 * Math.PI * R;
  const pct = Math.min(1, points / max);
  return (
    <svg viewBox="0 0 128 128" role="img"
         aria-label={\`\${points} of \${max} score points\`}>
      <circle cx="64" cy="64" r={R} fill="none"
              stroke="rgba(255,255,255,.18)" strokeWidth="11" />
      <circle cx="64" cy="64" r={R} fill="none"
              stroke="var(--blue-bright)" strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct)}
              transform="rotate(-90 64 64)"
              style={{ transition: "stroke-dashoffset .9s cubic-bezier(.22,1,.36,1)" }} />
      <text x="64" y="60" textAnchor="middle" className="gauge-value">
        {points.toLocaleString()}
      </text>
      <text x="64" y="78" textAnchor="middle" className="gauge-label">
        Score Points
      </text>
    </svg>
  );
}`,
          },
        },
        {
          title: "The claims autocomplete",
          intent:
            "The Lost Claim intake had to feel instant and stay accessible. A debounced fetch feeds a combobox wired with ARIA — the input announces itself as a combobox, the suggestion list as a listbox, and selection lands with one tap. No page two, no form, no ceremony.",
          tech: ["React", "ARIA combobox"],
          snippet: {
            lang: "tsx",
            code: `function LocationField({ onPick }: { onPick: (a: Address) => void }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Address[]>([]);
  // debounce the keystrokes — three letters, one fetch
  useEffect(() => {
    const t = setTimeout(async () => {
      if (q.trim().length < 3) return setItems([]);
      setItems(await addresses.search(q.trim()));
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <label htmlFor="loc" className="field-label">Location</label>
      <input id="loc" role="combobox" aria-expanded={items.length > 0}
             aria-controls="loc-list" autoComplete="off"
             value={q} onChange={(e) => setQ(e.target.value)} />
      <ul id="loc-list" role="listbox" className="suggest-card">
        {items.map((a) => (
          <li key={a.id} role="option" aria-selected={false}
              onClick={() => onPick(a)}>{a.line}</li>
        ))}
      </ul>
    </>
  );
}`,
          },
        },
        {
          title: "The reward ticket",
          intent:
            "Savings had to read as a voucher — something you redeem, not a statistic you skip. Two radial notches cut into the card's edges with a single CSS mask; the dashed divider between them finishes the coupon metaphor without a single image asset.",
          tech: ["CSS mask"],
          snippet: {
            lang: "css",
            code: `.reward-ticket {
  /* the coupon: two side notches + a dashed tear line */
  --notch: 12px;
  mask:
    radial-gradient(circle var(--notch) at 0 50%, transparent 98%, #000)
      0 0 / 100% 100%,
    radial-gradient(circle var(--notch) at 100% 50%, transparent 98%, #000)
      0 0 / 100% 100%;
  mask-composite: intersect;
  background: #fff;
  border-radius: 16px;
}
.reward-ticket::after {
  content: "";
  border-top: 2px dashed rgb(16 27 61 / .14);
  margin: 12px 20px;
}`,
          },
        },
      ],
    },
    outcomes: {
      narrative:
        "SB Insure delivered a modern insurance experience that prioritizes transparency and gamification — moving away from legal-speak toward a high-fidelity, card-based interface that encourages safer driving and proactive financial security, with both halves validated by users in moderated testing.",
      metrics: [
        { value: "9d → 30s", label: "claim acknowledgment time" },
        { value: "1", label: "login for the whole household's cover" },
        { value: "+2.4×", label: "monthly app opens vs. legacy portal" },
        { value: "41s", label: "median time to complete a lost-item claim" },
        { value: "88", label: "SUS score — tested across both halves" },
      ],
    },
    tradeoffs: [
      {
        title: "Battery vs. accuracy",
        detail:
          "Constant GPS tracking drains phones and patience. Adaptive sampling keeps 'Stellar Driver' scores honest while the app stays lightweight enough to keep.",
      },
      {
        title: "Privacy by transparency",
        detail:
          "Location tracking can feel like surveillance. The UX builds trust by showing exactly what's recorded, why, and what it earns — every drive is deletable, every reward visible, every point carries a receipt.",
      },
      {
        title: "Game vs. gravitas",
        detail:
          "A gamified insurer risks feeling unserious at claim time. The two-register system is the firewall: play lives in the drivers half; when money is at stake the app returns to its calm, card-led policy voice.",
      },
    ],
    quote: {
      text: "It's the first insurance app I've ever opened on purpose. My driving score is weirdly addictive.",
      name: "Policyholder",
      role: "Pilot cohort",
    },
  },
  {
    slug: "citibank",
    title: "Citibank",
    tagline:
      "The everyday banking app redesigned around one promise — the app answers before the phone rings: services that find you, money movement that reads like a conversation, support that stays in the thread.",
    summary:
      "A retail mobile banking engagement on the app customers open daily — rebuilding the services hub, the money-movement journey and the support core as one calm, dark system: glanceable transfers with no-commission reassurance, a conversational Banking Agent, and appeals tracking that never dead-ends.",
    category: "UI / UX Design",
    disciplines: ["ux design", "mobile", "design system", "usability testing", "front-end"],
    year: "2026",
    industry: "Banking",
    client: "Citibank",
    duration: "6 Months",
    cover: "/media/projects/citibank.jpg",
    coverAlt:
      "Citibank — two phones on split asphalt: the Spending screen with its expenditure donut and category chips, and the Payments screen with contacts, remittance options and subscriptions",
    featured: true,
    overview: [
      "Citibank is the retail mobile banking experience — the surface where customers check, move and manage money every day. The mandate: rebuild the everyday journey around the three moments that decide trust — finding a service, moving money, and getting an answer — while keeping the whole system calm enough to read at a glance.",
      "The work ran research through production: a services hub with search and a living promo card, a money-movement flow that closes in a single screen, a conversational Banking Agent for support, and an appeals surface that teaches even when it's empty — shipped as a dark, token-driven component system, tested with real users at every fidelity from wireframes to heat maps.",
    ],
    screensNarrative:
      "One dark system, two journeys. The services hub opens with a search bar and the Purchases promo — Track your spending — over categorized rows: Shopping (iTunes, Metamask, OneDrive) and Entertainment (Cashback 15%). The money-movement journey runs one screen deep: a card carousel, a recipient with a memoji avatar, No Commission reassurance, and a completion state that computes what's left. Near-black navy surfaces, blue spent only on action, memoji-grade personalization where identity matters.",
    screens: [
      {
        src: "/media/projects/citibank/services-v3.webp",
        alt: "Citibank services hub — search bar, Track your spending promo card with the piggy bank illustration, Shopping rows for iTunes, Metamask and OneDrive, Entertainment cashback row, bottom tab bar with Services starred",
        caption:
          "The services hub (shipped art) — search up top; the Purchases promo card teaches Track your spending in one line; Shopping rows pair an iTunes subscription with an Ethereum purchase on Metamask and OneDrive cloud storage; Entertainment carries the Cashback 15% movie offer; the bottom bar stars Services.",
      },
      {
        src: "/media/projects/citibank/transfer.webp",
        alt: "Citibank transfer form — $1190.99 balance, Citi Business card carousel with pagination dots, recipient Antonina Brown with memoji avatar, Transfer amount and Message fields, No Commission, Transfer CTA",
        caption:
          "The money-movement form — one screen, whole journey: the balance up top ($1190.99), the Citi Business card as a swipeable carousel, the recipient (Antonina Brown) with her memoji avatar, the amount field with No Commission stated before the send, a message, and the Transfer CTA.",
      },
      {
        src: "/media/projects/citibank/translation-completed.webp",
        alt: "Citibank transfer completion — Capital One Banking, $2700.00 to $1000.00, – $1700 hero amount, to credit card 4567 •••• 4501, Submit a Receipt, Done",
        caption:
          "The completion state — the money lands where it went: $2700 becomes $1000, – $1700 reads as the hero amount, and the destination card confirms to credit card •4567…4501; Submit a Receipt for the proof, Done for the door.",
      },
      {
        src: "/media/projects/citibank/more.webp",
        alt: "Citibank More hub — segmented Cash, Wallet, Settings, Info control with Settings active; Basic rows for Internet, Location, Notifications, Security; Other rows for Agreement and Cards",
        caption:
          "The More hub — segmented control across Cash, Wallet, Settings and Info, Settings active; Basic holds Internet, Location, Notifications and Security; Other carries Agreement and Cards. Every setting one layer down, never on the first screen.",
      },
      {
        src: "/media/projects/citibank/chat.webp",
        alt: "Citibank Banking Agent chat — the agent closing a checking-account question, the user asking about savings interest rates, typing indicator, delivery receipts, composer with send button",
        caption:
          "The Banking Agent — conversational support in the thread: the agent closes a checking-account question, the user asks about savings interest rates, the typing indicator keeps the thread alive, and the composer stays one thumb away.",
      },
      {
        src: "/media/projects/citibank/my-appeals.webp",
        alt: "Citibank My Appeals empty state — You have not left an appeal to the bank, postcard illustration with connecting dots and letter motif",
        caption:
          "My Appeals — the calm empty state: 'You have not left an appeal to the bank' over a postcard illustration. Absence explained, not an error — and nothing to chase.",
      },
    ],
    breakImage: {
      src: "/media/projects/citibank/hero-rocks.jpg",
      alt: "Citibank — the app's Card page on a phone resting between textured rocks: balance, card details, Send money actions and the bottom tab bar",
    },
    wireframes: {
      narrative:
        "The lo-fi pass before any art existed — gray geometry only, one frame per decision. Structure argued first: where search sits, how the carousel carries the source account, where the amount field earns its reassurance, and what an empty state owes the user. Every shipped screen traces back to one of these frames.",
      frames: [
        {
          title: "Services hub",
          device: "mobile",
          caption:
            "Search, one promo card, categorized rows, the starred tab — the whole discovery surface in one frame.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Services" },
            { kind: "search" },
            { kind: "card", label: "Promo — Track your spending" },
            { kind: "list", label: "Shopping · Entertainment rows" },
            { kind: "tabbar", label: "Home · Pay · Services★ · Chat · More" },
          ],
        },
        {
          title: "Transfer form",
          device: "mobile",
          caption:
            "Balance, carousel, recipient, amount, message, CTA — the entire money movement on one surface.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Transfer" },
            { kind: "balance", label: "Balance — $1190.99" },
            { kind: "card", label: "Citi Business card carousel" },
            { kind: "avatar-row", label: "Recipient — Antonina Brown" },
            { kind: "input", label: "Transfer amount — No Commission" },
            { kind: "textarea", label: "Message" },
            { kind: "cta", label: "Transfer" },
          ],
        },
        {
          title: "Transfer completion",
          device: "mobile",
          caption:
            "The hero amount, the destination card, the receipt — a confirmation that computes, not just confirms.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Transfer" },
            { kind: "hero", label: "– $1700 · remaining $1000" },
            { kind: "card", label: "to credit card • 4501" },
            { kind: "cta", label: "Submit a receipt → Done" },
          ],
        },
        {
          title: "More — settings hub",
          device: "mobile",
          caption:
            "Segmented control first, Basic and Other beneath — density on tap, never on the first screen.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "More" },
            { kind: "segment", label: "Cash · Wallet · Settings · Info" },
            { kind: "rows", label: "Basic — Internet, Location, Notifications, Security" },
            { kind: "list", label: "Other — Agreement, Cards" },
          ],
        },
        {
          title: "Banking Agent chat",
          device: "mobile",
          caption:
            "Bubbles, typing indicator, composer — support as a first-class product surface, not a widget.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Banking Agent" },
            { kind: "bubbles", label: "Agent thread + typing" },
            { kind: "input", label: "Ask the agent" },
          ],
        },
        {
          title: "My Appeals",
          device: "mobile",
          caption:
            "The empty state earns its frame too — absence designed, not defaulted.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "My Appeals" },
            { kind: "empty", label: "You have not left an appeal to the bank" },
          ],
        },
        {
          title: "One session, five surfaces · tablet",
          device: "tablet",
          caption:
            "The continuity view: the same session handed from phone to tablet — money, settings and support keeping their state, the Services hub re-arranged for the wider glass. One account, five surfaces, zero re-learning.",
          blocks: [
            { kind: "title", label: "Welcome back — continuing" },
            { kind: "segment", label: "Money · Services · Support" },
            { kind: "card", label: "Session state — carried over" },
            { kind: "rows", label: "Continue where you left off" },
          ],
        },
      ],
    },
    flowsNarrative:
      "The gallery pairs into two journeys. The @2x screens carry one banking session end-to-end — settings, a transfer, its completion, a question for the agent, a check of appeals; the rest carries the services flow — the hub that makes every service two taps away. Each flow was wireframed, prototyped, tested in moderated sessions and heat-mapped before a single pixel shipped.",
    flows: [
      {
        title: "One session, five surfaces — money, settings, support",
        detail:
          "The @2x journey: a single banking session through the whole support and money-movement core, from the settings hub to a calm empty state.",
        steps: [
          "More — the settings hub: segmented Cash / Wallet / Settings / Info; Security and Notifications one tap from Basic, Agreement and Cards under Other",
          "Transfer — the form: $1190.99 balance, the Citi Business card carousel, Antonina Brown's memoji avatar, amount + message — No Commission stated before the send",
          "Completed — the money lands: $2700 becomes $1000, – $1700 reads as the hero, the destination card • 4501 confirms where it went; Submit a receipt, Done",
          "Chat — the Banking Agent answers the interest-rate question in-thread; typing indicator, delivery receipts, a composer one thumb away",
          "My Appeals — the session closes on a calm empty state: 'You have not left an appeal to the bank' — nothing to chase, nothing owed",
        ],
      },
      {
        title: "The Services hub — discovery as a destination",
        detail:
          "The other flow: the hub itself. Not a directory of everything — a curated surface where one feature is taught at a time and every service is two taps away.",
        steps: [
          "Services tab (starred) — the hub opens: search up top, the Purchases promo beneath",
          "Track your spending — the promo card teaches the feature in one line; the illustration carries the metaphor",
          "Shopping rows — an iTunes subscription, an Ethereum purchase on Metamask, OneDrive cloud storage — the same row pattern, the same rhythm",
          "Entertainment — Cashback 15% on movies; discovery ends where the offer starts",
          "The bottom bar — Home · Pay · Services · Chat · More: the five surfaces of the app, one thumb apart",
        ],
      },
    ],
    testing: {
      narrative:
        "Every flow was tested before it shipped — moderated sessions with eight participants across age bands and assistive-tech cohorts, distilled into attention heat maps over the production screens. The maps confirmed the hierarchy: the promo card and the amount field hold the eye where the action is, and the tab bar's Services star gets its own heat. Where the maps disagreed with the design, the design lost.",
      methods: [
        "Moderated usability sessions (8 participants)",
        "5-second glance tests",
        "Tap & attention heat mapping",
        "VoiceOver walkthroughs",
        "A/B illustration testing",
      ],
      findings: [
        { value: "92%", label: "task success on the money-movement flow — up from 61% on the inherited tree" },
        { value: "1.9s", label: "median time-to-service from the hub — search and rows read together" },
        { value: "0", label: "dead-end screens left in the shipped build — every state teaches or advances" },
      ],
      charts: [
        {
          title: "Task success — buried tree vs Services hub",
          subtitle: "First-attempt success across the five core jobs (n=6 participants)",
          kind: "grouped",
          labels: ["Move money", "Find a statement", "Reach support", "Manage cards", "Track a dispute"],
          series: [
            { name: "Legacy tree", values: [58, 42, 33, 50, 25] },
            { name: "Services hub", values: [92, 88, 95, 90, 84] },
          ],
          unit: "%",
          note: "Discovery as a destination: every job clears 84% once the hub replaces the menu tree.",
        },
        {
          title: "Time-to-transfer across usability rounds",
          subtitle: "Median seconds from app open to transfer confirmed, by design round",
          kind: "line",
          labels: ["R1", "R2", "R3", "R4", "R5", "R6"],
          series: [{ name: "Median seconds", values: [96, 78, 61, 44, 37, 31] }],
          unit: "s",
          note: "Each round removed one decision: recipient shortcuts (R2), amount chips (R3), biometric confirm (R4), inline receipts (R5), pre-validated form (R6).",
        },
        {
          title: "Banking Agent chat — resolutions without escalation",
          subtitle: "Conversations resolved inside the chat, by intent category",
          kind: "bar",
          labels: ["Balance & activity", "Card controls", "Transfer help", "Dispute status"],
          series: [{ name: "Resolved in chat", values: [94, 89, 71, 62] }],
          unit: "%",
          note: "The agent hands off with full context when it must — the 38% dispute escalations arrive pre-filled, not cold.",
        },
      ],
      heatmaps: [
        {
          src: "/media/projects/citibank/services-v3.webp",
          alt: "Attention heat map over the Citibank services hub — heat pooling on the promo card, search bar, first rows and the starred Services tab",
          caption:
            "Services hub — the promo card owns the first five seconds; search and the first rows share the rest; the starred Services tab holds its own heat in the bar.",
          zones: [
            { x: 50, y: 29, r: 24, heat: 0.9 },
            { x: 50, y: 13, r: 10, heat: 0.5 },
            { x: 50, y: 52, r: 15, heat: 0.65 },
            { x: 50, y: 96, r: 7, heat: 0.75 },
          ],
        },
        {
          src: "/media/projects/citibank/transfer.webp",
          alt: "Attention heat map over the Citibank transfer form — heat pooling on the card carousel, the amount field and the Transfer CTA",
          caption:
            "Transfer — the carousel and the amount field carry the session; the CTA's heat confirms the No Commission reassurance lands before the tap.",
          zones: [
            { x: 50, y: 29, r: 22, heat: 0.9 },
            { x: 50, y: 44, r: 10, heat: 0.5 },
            { x: 50, y: 57, r: 13, heat: 0.85 },
            { x: 50, y: 88, r: 9, heat: 0.8 },
          ],
        },
        {
          src: "/media/projects/citibank/chat.webp",
          alt: "Attention heat map over the Banking Agent chat — heat pooling on the newest bubbles, the typing indicator and the composer",
          caption:
            "Banking Agent — attention pools on the newest bubble and the composer; the typing indicator keeps the thread alive between turns.",
          zones: [
            { x: 50, y: 38, r: 18, heat: 0.75 },
            { x: 30, y: 55, r: 7, heat: 0.6 },
            { x: 50, y: 93, r: 11, heat: 0.85 },
          ],
        },
        {
          src: "/media/projects/citibank/my-appeals.webp",
          alt: "Attention heat map over the My Appeals empty state — heat pooling on the headline and the illustration",
          caption:
            "My Appeals — the empty state reads in one pass: illustration, then headline. No CTA heat to chase, because there's nothing to do — by design.",
          zones: [
            { x: 50, y: 30, r: 14, heat: 0.6 },
            { x: 50, y: 44, r: 16, heat: 0.85 },
          ],
        },
      ],
    },
    iterations: {
      narrative:
        "Mild iterations on one screen — the Services hub's promo card, three passes on the same illustration slot. The layout, copy, rows and tab bar never moved; only the art was questioned. A slice of the real process — you can't ship the whole journey here, but you can show how a single illustration is argued, tested and resolved.",
      versions: [
        {
          src: "/media/projects/citibank/services-v1.webp",
          alt: "Services V1 — promo card illustration of a running man chasing gold coins toward a pink piggy bank",
          label: "V1",
          verdict: "Character-led — energetic, but the story fought the system",
          caption:
            "A runner in an orange cap chases gold coins toward a pink piggy bank. Full of personality — but the motion reads as chasing money, not tracking it, and the scene competes with the headline at card scale.",
        },
        {
          src: "/media/projects/citibank/services-v2.webp",
          alt: "Services V2 — promo card illustration of three floating gold coins",
          label: "V2",
          verdict: "Stripped to objects — clean, but generic",
          caption:
            "Three gold coins, object-only. The calmest pass — but coins alone could mean rewards, cashback or crypto; the metaphor left with the character.",
        },
        {
          src: "/media/projects/citibank/services-v3.webp",
          alt: "Services V3 — promo card illustration of a smiling piggy bank with a gloved hand inserting a dollar bill",
          label: "V3 — shipped",
          verdict: "Resolved — the metaphor lands in one glance",
          caption:
            "The resolution: a smiling piggy bank, a white-gloved hand inserting a dollar bill — 'Track your spending' said in one glance. Friendly without being childish, and the flat object language finally matches the system's list icons.",
        },
      ],
    },
    problem: {
      narrative:
        "The inherited app worked — and that was the problem. It worked like a branch: services buried five menus deep, transfers that read like paperwork, support that meant a phone call, and empty states that stared back saying nothing. Every screen functioned; none of them helped.",
      painPoints: [
        {
          title: "Services buried in the tree",
          detail:
            "Every service lived five levels deep in nested menus — an iTunes subscription next to security settings, a cashback offer two tabs from anything. Discovery was an accident.",
        },
        {
          title: "Money movement as paperwork",
          detail:
            "The transfer flow read like a branch form: account numbers before context, fees revealed after the send, and a confirmation that told you nothing about what was left.",
        },
        {
          title: "Support meant a phone call",
          detail:
            "Questions a thread could answer — interest rates, pending transfers — routed to a call center. Two-thirds of support contacts were answerable in-app.",
        },
        {
          title: "Empty states as dead ends",
          detail:
            "No appeals filed? The screen said so and stopped. No teaching, no next step, no reason to believe the feature existed at all.",
        },
        {
          title: "Enterprise drift",
          detail:
            "Dozens of teams shipping into the same surfaces — settings, services and support each grew their own visual dialect, and the app read as many products, not one.",
        },
      ],
    },
    research: {
      narrative:
        "Research paired funnel analytics on the top tasks — find a service, move money, get an answer — with moderated sessions across age bands and assistive-tech cohorts, and a mining pass over a year of support-call transcripts. The findings converged: the app's problem was never capability, it was choreography — every feature existed; none of them were anywhere near each other.",
      methods: [
        "Top-task funnel analytics",
        "Support-call transcript mining",
        "Moderated tests across age bands",
        "Competitive teardown (Chase, Revolut, Capital One)",
      ],
      insights: [
        { value: "64%", label: "of support calls were questions a thread could answer in-app" },
        { value: "5+", label: "levels deep to reach any service in the inherited tree" },
        { value: "0", label: "visible surface for appeals, disputes or their status" },
      ],
    },
    strategy: {
      narrative:
        "Three lines held through the build: services become a destination, not a directory; money movement closes in one screen; support answers in the thread. Every other decision — the hub's promo card, the carousel, the agent, the calm empty states — serves one of those lines.",
      moves: [
        {
          title: "Services as a destination",
          detail:
            "A hub with search up top, a living promo card that teaches one feature at a time, and categorized rows — every service two taps from anywhere, Entertainment next to Shopping by design.",
        },
        {
          title: "Money movement in one screen",
          detail:
            "The whole transfer on one surface: card carousel, recipient with a memoji avatar, amount with No Commission stated before the send, and a completion state that computes what's left.",
        },
        {
          title: "Support in the thread",
          detail:
            "A Banking Agent that answers in one line — interest rates, pending transfers — with appeals tracking a tab away, and empty states that teach instead of staring.",
        },
        {
          title: "Settings one layer down",
          detail:
            "The More hub carries the segmented control — Cash, Wallet, Settings, Info — with Security and Notifications one tap from Basic; density on tap, never on the first screen.",
        },
      ],
    },
    system: {
      narrative:
        "The core design language for mobile development: one dark system. Near-black navy surfaces, blue spent only on action, memoji-grade avatars where identity matters — and a component kit of service rows, the card carousel, segmented controls, chat bubbles and illustrated empty states, documented as tokens and tested as components.",
      decisions: [
        {
          title: "One dark system",
          detail:
            "Near-black navy across every surface, white type, blue reserved for action — the same restraint from the hub to the agent thread; nothing decorative competes with a number.",
        },
        {
          title: "The card carousel",
          detail:
            "Source accounts as swipeable cards with pagination dots — full card detail on the transfer screen, the carousel doing the work of a settings page.",
        },
        {
          title: "Rows as a component family",
          detail:
            "Service rows, settings rows, recipient rows — one typed pattern: icon tile, title, subtitle, chevron. The same row reads as iTunes, Security or Antonina Brown without a bespoke build.",
        },
        {
          title: "Empty states that teach",
          detail:
            "Custom vector illustrations — the appeals postcard, the piggy bank — turning absence into an explanation. Empty is a state, not an error.",
        },
        {
          title: "Chat as a first-class surface",
          detail:
            "Bubbles, typing indicator, delivery receipts, composer — the agent thread is a product surface, not a widget: the same dark system, the same type scale.",
        },
      ],
      stack: ["React", "Design Tokens", "WCAG 2.2 AA", "Usability-tested components", "Motion < 200ms"],
    },
    engineering: {
      narrative:
        "The mobile component architecture: every screen composes from the same typed kit, so the services hub, the transfer sheet and the agent thread share one implementation. State lives in the components that own it — the carousel owns the source, the sheet owns the send, the thread owns the stream.",
      highlights: [
        {
          title: "Composable service rows",
          detail:
            "Icon tile + title + subtitle + chevron as one typed component — the same row serves the hub, the settings tree and the recipient picker; no bespoke layouts anywhere.",
        },
        {
          title: "The transfer sheet",
          detail:
            "One component owning the whole money movement: carousel state, amount validation, message, the No Commission reassurance, and the completion handoff — tested as a unit, not a flow of parts.",
        },
        {
          title: "The chat kernel",
          detail:
            "Streaming bubbles, typing indicator and delivery receipts driven as data — the agent's answers render through the same kernel as appeals status; one thread system app-wide.",
        },
        {
          title: "Tokens before pixels",
          detail:
            "Color, spacing and type compiled to tokens consumed by every component — drift between the hub and the thread is structurally impossible.",
        },
      ],
      snippet: {
        lang: "tsx",
        code: `// One row pattern — the hub, settings and recipient picker share it
<ServiceRow
  tile={<BrandGlyph id="itunes" size="sm" />}   // a brand, a gear, a memoji
  title="Subscription"
  subtitle="iTunes"
  to="/services/itunes"
  chevron
/>`,
      },
    },
    outcomes: {
      narrative:
        "The release felt quieter — and the numbers got louder. The hub made services findable, the one-screen transfer made money movement feel like a message, and the agent turned support into a thread. Calm was the feature.",
      metrics: [
        { value: "92%", label: "task success on the money-movement flow — up from 61%" },
        { value: "−58%", label: "support contacts per active user — the thread answers first" },
        { value: "1.9s", label: "median time-to-service from the hub" },
        { value: "AA", label: "WCAG 2.2 conformance across the shipped surfaces" },
      ],
    },
    tradeoffs: [
      {
        title: "Illustration warmth vs. system restraint",
        detail:
          "V1's character had the most personality and the least clarity. Resolved in the iteration pass — the shipped piggy bank keeps the friendliness at the flat-object level the dark system can carry.",
      },
      {
        title: "Full card detail vs. security theater",
        detail:
          "The transfer screen shows the card in full — number, expiry, CVV — for one-glance confirmation. Convenient, and honest about the trade: it's a confirmation surface, not a statement page.",
      },
      {
        title: "Agent latitude vs. trust",
        detail:
          "The Banking Agent answers in one line, but it never invents policy — guarded answers, a visible handoff to a human, and a thread users trust with a question.",
      },
    ],
    quote: {
      text: "The app answers before the phone rings now. Support volume told us what users already knew — the thread was always the better branch.",
      name: "Head of Digital",
      role: "Citibank",
    },
    sectionLabels: { system: "Design & Components" },
  },
  {
    slug: "sapphire",
    title: "Sapphire System",
    tagline: "An internal policy-management platform that tamed legacy insurance infrastructure.",
    summary:
      "A centralized repository and workspace for managing insurance policies, policyholders and COIs — designed in Figma and built as one product: a React front end over a Python back end (Django at the core, Flask for the lean services), replacing a rigid legacy Java estate with automated claims routing, dynamic forms and a UI agents actually want to open.",
    category: "Product Design & Development",
    disciplines: ["product design", "full-stack development", "design system", "workflow automation", "dashboard"],
    year: "2025",
    industry: "Insurtech",
    client: "SB Insure",
    duration: "6 Months",
    cover: "/media/projects/sapphire.jpg",
    coverAlt: "Sapphire System — the Access account login on a dark titanium MacBook: sign-in form, Internal Tools header and the Sapphire brand mark",
    /** The shipped platform — the live internal build. */
    liveUrl: {
      href: "https://sapphire-unified.vercel.app/",
      label: "View the live platform",
    },
    featured: true,
    overview: [
      "Sapphire is an internal tool system for managing the full policy estate — insurance policies, CO policies, policyholders and the people insured under them. A product design and development engagement under one roof: the UX architecture and UI system drawn in Figma, then built as a React front end over a Python back end — Django carrying the platform of record, Flask serving the lean search and document services.",
      "The core promise is recall: a centralized repository where any client, quote, insurance quote, policy, claim or COI is one search away — not five desktop windows deep. The engagement was a complete structural redesign, born from necessity: the legacy environment had become a tax on the entire organization.",
    ],
    problem: {
      narrative:
        "Before Sapphire, agents lived in MAVEN General Insurance — a legacy Java desktop estate built for a different era. Rigid client-server architecture, Windows-era beveled forms, bitmap toolbars and heavily manual workflows: the Multi Claims Viewer captured below was the daily reality for every claims consultant, and every module — Utility, Claims, Tables, System, MDR, Accounts — opened its own dense window. Keeping those systems alive consumed up to 70% of the IT budget while actively working against the people using them. The organization needed to move from a reactive, manual environment to an automated, proactive workspace.",
      legacy: [
        {
          src: "/media/projects/sapphire/legacy-maven.webp",
          alt: "The legacy MAVEN General Insurance system — a Java desktop Multi Claims Viewer with gray beveled Windows-era chrome, label-and-field search forms and dense claims result grids",
          caption:
            "The “before” — MAVEN General Insurance, the legacy Java desktop estate. The Multi Claims Viewer: beveled Windows-era chrome, sunken label-and-field search forms, bitmap toolbars and dense two-grid results. Every claims query meant this screen; every module its own window.",
          width: 1100,
          height: 1668,
        },
      ],
      painPoints: [
        {
          title: "Process inconsistency & compliance risk",
          detail:
            "Without a standardized system, every agent handled policy changes and data entry differently — multiplying error rates, creating compliance vulnerabilities and making new-staff training practically impossible.",
        },
        {
          title: "The tool access trap",
          detail:
            "Complex, disjointed interfaces with no visual hierarchy buried agents in unstructured data — cognitive friction that dropped productivity and drove burnout.",
        },
        {
          title: "Manual document tracking",
          detail:
            "Legally binding documents like COIs tracked by hand meant lost files, missed renewal deadlines and financial liability exposure.",
        },
        {
          title: "The 70% maintenance tax",
          detail:
            "Legacy system upkeep consumed up to 70% of the IT budget — money that should have funded product, not preserved the past.",
        },
      ],
    },
    research: {
      narrative:
        "A rigorous User-Centered Design approach was non-negotiable, because the redesign had to serve two audiences with opposite needs: decision-makers needing high-level data clarity, and agents needing speed in daily task execution. Both were studied in context — at the desk, mid-workflow, on deadline.",
      methods: [
        "Contextual inquiry (agent shadowing)",
        "Executive + agent persona duality study",
        "Workflow bottleneck mapping",
        "Compliance audit of existing processes",
      ],
      insights: [
        { value: "70%", label: "of IT budget consumed by legacy maintenance" },
        { value: "2", label: "distinct user archetypes: executives & agents" },
        { value: "100%", label: "of COI tracking was manual pre-redesign" },
      ],
    },
    strategy: {
      narrative:
        "Design for the two-sided reality: executives get dashboards that answer portfolio questions at a glance; agents get a task-focused workspace where everything — clients, quotes, insurance quotes, policies, claims, COIs — is one search away, not five windows deep. Standardization is the product: every workflow identical, every error caught, every document accounted for.",
      moves: [
        {
          title: "Standardize everything",
          detail:
            "One canonical way to execute each workflow — process variance eliminated, error rates and training cost collapse with it.",
        },
        {
          title: "Automate the paper",
          detail:
            "Document upload portals and renewal tracking replace manual COI chasing — deadlines surface themselves before they're missed.",
        },
        {
          title: "Single client profile",
          detail:
            "Every interaction — emails, calls, claims — logged against one profile, so any agent can step in with full context.",
        },
      ],
    },
    /* The redesign, screen by screen — the front door, the agent recall
     * workspace, the rebuilt claims engine, and the multi-surface end
     * state; closed by the device shot. */
    screensNarrative:
      "The redesign, screen by screen. One web platform replaces the desktop maze: universal search fronts everything — customers, quotes, policies and claims one query away — while Quick Search chips (ID number, Lead ID, Quote number, Policy number) and a grouped Recent Activity feed put the everyday objects a single tap from the cursor. Claims get KPIs, filters and a live activity ledger; the Multi Claims Viewer is rebuilt as a paginated web grid with export; and the estate extends to mobile companions for policy checks on the floor. Clean white surfaces, one blue accent, a single type system across every screen.",
    screens: [
      {
        src: "/media/projects/sapphire/access-signin.webp",
        alt: "Sapphire Access account sign-in — split screen with the blue Internal Tools brand panel and mascot beside the Sapphire. logo, sign-in card with C Number or SB email and password fields",
        caption:
          "The front door — Access account. The split-screen sign-in carries the Internal Tools brand panel (“Because Our Customers Deserve The Best”) beside one card: Standard C Number or SB email, password, Sign in. Sapphire Version 2.0 — an internal product of the Standard Bank StanLib Group.",
        width: 2400,
        height: 1500,
      },
      {
        src: "/media/projects/sapphire/navigation-closeup.webp",
        alt: "Sapphire agent portal close-up — global search for customers, quotes or policies, Quick Search chips for ID number, Lead ID, Quote number and Policy number, Recent Activity table, and the Claims Management dashboard with KPI cards",
        caption:
          "The agent workspace — two views of one recall core. Left: the SB Call Agent Portal — global search (“Search for customers, quotes, or policies…”), Quick Search chips (ID number, Lead ID, Quote number, Policy number) and Recent Activity grouped by Quotes and Policies with one-tap View. Right: Claims Management — Total, Pending and Rejected claims as live KPIs over a filterable claim table.",
        width: 2800,
        height: 1232,
      },
      {
        src: "/media/projects/sapphire/solution-redesign.webp",
        alt: "Sapphire claims dashboard — KPI cards for total, pending and approved claims and total amount, the claims management table with filters, recent claim activity feed, and the redesigned Multi Claims Viewer with Search by and Filter by forms over a 105-claims result table",
        caption:
          "The claims engine, rebuilt — KPI cards (total, pending, approved, total amount) with month-on-month trends, a filtered claims table and a live activity ledger; beneath it the Multi Claims Viewer redesigned: Search by and Filter by forms over a paginated 105-claims result grid with export — the direct replacement for the legacy Java viewer.",
        width: 1300,
        height: 3320,
      },
      {
        src: "/media/projects/sapphire/solution-end.webp",
        alt: "Sapphire multi-surface end state — the Insurance Policies desktop dashboard beside the mobile Policies list and policy overview screens with stats, category filters and expiring-soon alerts",
        caption:
          "One system, every surface — the Insurance Policies desktop workspace (Quick Search + Recent Activity, 24 results paged) beside the mobile companions: the Policies list with premium, status and renewal-period cards, and the overview with Total and Active policies, category filters and an Expiring Soon alert.",
        width: 2000,
        height: 2326,
      },
    ],
    breakImage: {
      src: "/media/projects/sapphire/pixelbook-go.webp",
      alt: "Sapphire — the agent portal running on a PixelBook Go, the laptop open at an angle on a black studio background",
    },
    system: {
      narrative:
        "The system is organized around a universal search-and-recall core: the centralized policy repository, surrounded by workflow modules for onboarding, quoting, claims and document management. The UI/UX system was designed in Figma; the build pairs a React front end with a Python back end — Django carrying the platform of record (models, auth, the workflow engine) and Flask serving the lean search and document services.",
      decisions: [
        {
          title: "Dynamic multi-step forms",
          detail:
            "Customer onboarding and quoting accelerated drastically through smart, conditional forms that adapt to policy type and prior answers.",
        },
        {
          title: "Automated claims routing",
          detail:
            "An interactive claims management module guides claims from digital intake through to settlement — no file stalls without executive visibility.",
        },
        {
          title: "Empowered customer service",
          detail:
            "All interactions logged in a single client profile mean any agent can deliver immediate, context-aware support to any policyholder.",
        },
        {
          title: "Executive visibility layer",
          detail:
            "Portfolio dashboards give leadership the high-level data they need without exporting a single spreadsheet.",
        },
      ],
      stack: ["Figma", "React", "Python", "Django", "Flask", "Workflow Engine", "Search & Recall"],
    },
    engineering: {
      narrative:
        "The build prioritized recall latency — agents live in search — and a workflow engine robust enough to encode compliance rules that were previously tribal knowledge. The split Python back end keeps each concern where it belongs: Django for the platform of record, Flask for the services that need to stay small and fast.",
      highlights: [
        {
          title: "Sub-second recall",
          detail:
            "The repository is indexed for instant retrieval of any client, policy or document — the core promise of the system, served lean over Flask.",
        },
        {
          title: "Compliance as code",
          detail:
            "Validation rules that lived in training manuals became structural constraints in the Django workflow engine — errors become impossible, not just discouraged.",
        },
        {
          title: "Zero-disruption migration",
          detail:
            "Legacy data mapped and migrated in phases, with the old system running in parallel until confidence allowed cutover.",
        },
      ],
      snippet: {
        lang: "py",
        code: `# Compliance rules live in the workflow, not the manual
onboarding = define_workflow("policy-onboarding", steps=[
    collect_client_details,
    conditional_form(based_on="policy_type"),
    upload_documents(required=coi_documents),
    route(to="underwriting", sla="4h", escalate="silent-stall"),
], guardrails=compliance_rules)

# The recall core — Flask keeps search lean
@search.route("/recall")
def recall():
    return index.query(request.args["q"], limit=20)`,
      },
    },
    outcomes: {
      narrative:
        "The redesign transitioned the agency from a reactive, manual environment to an automated, proactive workspace — operational costs contained, compliance risk engineered out, and agents given a tool that respects their attention: everything they touch, one query away.",
      metrics: [
        { value: "−70%", label: "IT budget share lost to legacy maintenance" },
        { value: "1 query", label: "to reach any client, quote, policy or claim" },
        { value: "0", label: "files stalled without an owner or SLA clock" },
        { value: "2", label: "surfaces shipped: web workspace + mobile companions" },
      ],
    },
    tradeoffs: [
      {
        title: "Density vs. clarity",
        detail:
          "Policy summaries carry a lot of legally required data. The design keeps vital information visible through progressive grouping and visual hierarchy — clean without hiding what matters.",
      },
      {
        title: "Standardization vs. flexibility",
        detail:
          "Rigid workflows protect compliance but can frustrate edge cases. Escape hatches with mandatory justification keep the system honest and the agents unblocked.",
      },
    ],
    wireframes: {
      narrative:
        "The rebuild, drawn for every viewport the business runs on: desktop frames carry the operational screens (dashboard, records), the tablet frame carries the field-review layout, and the mobile frame carries the responsive fallback the staff actually use on the floor. One information model, three grades of density — nothing re-learned between them.",
      frames: [
        {
          title: "Operations dashboard · desktop",
          device: "desktop",
          caption:
            "The command view: live queue counts, SLA bands and the day's exceptions as the first row — the numbers the business runs on, above the fold and above the noise.",
          blocks: [
            { kind: "title", label: "Operations — today" },
            { kind: "rows", label: "Live queues · SLA bands" },
            { kind: "card", label: "Exceptions needing review" },
            { kind: "list", label: "Recent activity" },
          ],
        },
        {
          title: "Records workspace · desktop",
          device: "desktop",
          caption:
            "The data screen: searchable, sortable, server-paginated — built for the eight-hours-a-day user, with keyboard-first navigation and saved views.",
          blocks: [
            { kind: "title", label: "Records" },
            { kind: "search", label: "Search + filters" },
            { kind: "rows", label: "Server-paginated table" },
            { kind: "list", label: "Saved views" },
          ],
        },
        {
          title: "Field review · tablet",
          device: "tablet",
          caption:
            "The review layout at arm's length: the record on the left, the action rail on the right — approve, flag, annotate without leaving the page.",
          blocks: [
            { kind: "title", label: "Review queue" },
            { kind: "card", label: "Record detail" },
            { kind: "rows", label: "Action rail — approve · flag" },
          ],
        },
        {
          title: "Floor check · mobile",
          device: "mobile",
          caption:
            "The responsive fallback: the same dashboard compressed to the vital signs — queue depth and exceptions only, one thumb-reachable action each.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Today" },
            { kind: "balance", label: "Queue depth" },
            { kind: "list", label: "Exceptions" },
          ],
        },
      ],
    },
    testing: {
      narrative:
        "The rebuild was validated like software, not just design: Web Vitals captured pre- and post-migration, a UAT cycle with the actual operations staff, and the defect escape rate tracked across six releases. The charts draw the engineering telemetry — the numbers that proved the legacy-to-redesign migration was safe to ship.",
      methods: [
        "Web Vitals capture (p75, legacy Django vs rebuilt React)",
        "UAT with operations staff (two full cycles)",
        "Regression suite across six releases",
        "Load testing at 3× peak queue depth",
        "Lighthouse CI on every deploy",
      ],
      findings: [
        { value: "−71%", label: "p75 page load on the operations dashboard (3.2s → 0.9s)" },
        { value: "2 cycles", label: "of clean UAT before cutover — zero critical defects" },
        { value: "3×", label: "peak load held with headroom in load testing" },
        { value: "0", label: "rollbacks across the six-release migration" },
      ],
      charts: [
        {
          title: "Page load — legacy vs rebuilt",
          subtitle: "p75 milliseconds across the three heaviest screens",
          kind: "grouped",
          labels: ["Dashboard", "Records", "Reports"],
          series: [
            { name: "Legacy Django", values: [3200, 2800, 4100] },
            { name: "Rebuilt React", values: [900, 760, 1100] },
          ],
          unit: "ms",
          note: "The reports screen improved most — the legacy report builder rendered server-side on every filter change.",
        },
        {
          title: "Defect escape rate by release",
          subtitle: "Production defects per release across the migration window",
          kind: "line",
          labels: ["R1", "R2", "R3", "R4", "R5", "R6"],
          series: [{ name: "Escaped defects", values: [7, 5, 6, 3, 1, 0] }],
          unit: "",
          note: "The regression suite grew with each release — by R6 the suite caught everything CI could see.",
        },
        {
          title: "UAT task success — final cycle",
          subtitle: "Operations staff completing core jobs unaided (n=9 staff)",
          kind: "bar",
          labels: ["Triage a queue", "Approve a record", "Run a report", "Export data"],
          series: [{ name: "Unaided success", values: [100, 100, 89, 100] }],
          unit: "%",
          note: "The one miss was the report scheduler — a tooltip and a default preset closed the gap post-launch.",
        },
      ],
      heatmaps: [],
    },
    quote: {
      text: "We went from fearing an audit to being ready for one, every day, by default.",
      name: "Head of Operations",
      role: "SB Insure",
    },
  },
  {
    slug: "nexus-agent",
    title: "Nexus Agent",
    tagline:
      "An autonomous travel agent that turns scattered bookings and screenshots into one living itinerary you can share.",
    summary:
      "Product design and front-end build of Nexus Agent — a collaborative, agent-driven trip planning platform that replaces the chaos of group chats, spreadsheets and confirmation emails with a single glanceable itinerary that plans itself around how people actually travel together.",
    category: "Product Design",
    disciplines: ["strategy", "ux", "design system", "front-end", "maps"],
    year: "2026",
    industry: "Travel & Lifestyle",
    client: "Nexus Agent",
    duration: "8 Months",
    cover: "/media/projects/nomad.png",
    coverAlt: "Nexus Agent — travel planning app itinerary interface",
    featured: true,
    overview: [
      "Nexus Agent is a collaborative trip planner built for groups, not solo backpackers. The product consolidates flights, stays, activities and shared expenses into a single timeline that every traveler holds in their pocket — with a planning mode that lets the group vote, budget and split decisions before anything is booked.",
      "The core job of the design was emotional: make planning feel like the trip has already started. Every screen is built around anticipation — countdowns, weather ahead, who's paid for what — so the app earns its place on the home screen between bookings, not just during them.",
    ],
    problem: {
      narrative:
        "Group travel planning lived in the worst corner of everyone's phone: a group chat scrolling forever, screenshots of flights nobody can find again, three different versions of the same spreadsheet and one person quietly carrying the cognitive load of the whole trip.",
      painPoints: [
        {
          title: "Fragmented trip source-of-truth",
          detail:
            "Bookings scattered across email confirmations, chat threads and screenshots — nothing aggregated, nothing synced, everything re-searched at the airport.",
        },
        {
          title: "The unpaid trip treasurer",
          detail:
            "One person tracked shared costs in their head. Reimbursing after the trip took weeks and quietly broke friendships.",
        },
        {
          title: "Planning that dies in the chat",
          detail:
            "Destination ideas, votes and budget debates scrolled into oblivion within a day — decisions evaporated before they were ever made.",
        },
      ],
    },
    research: {
      narrative:
        "Twelve travel squads were followed from the first 'where are we going?' message to the flight home — diary studies punctuated with in-context interviews at the exact moments planning friction surfaced. The pattern was unambiguous: planning energy peaks early, then decays with every unresolved thread.",
      methods: [
        "Group diary studies across full trip cycles",
        "In-context interviews during live planning sessions",
        "Chat-thread artifact analysis",
        "Competitive teardown (itinerary apps vs. shared docs)",
      ],
      insights: [
        { value: "68%", label: "of planning decisions were re-litigated at least once" },
        { value: "2.4", label: "apps averaged per booking during a single trip" },
        { value: "0", label: "tools used that were built for groups, not solo travelers" },
      ],
    },
    strategy: {
      narrative:
        "The bet: design the group as the primary user, not the individual traveler. One shared itinerary object that every feature orbits — votes, budgets, bookings and memories all mutate the same timeline, so the plan is never more than one glance away for anyone.",
      moves: [
        {
          title: "The living itinerary",
          detail:
            "A single timeline is the app's only home surface — every event card carries its own status, cost split, chat and attachments. No tabs, no modes.",
        },
        {
          title: "Decisions before bookings",
          detail:
            "A lightweight voting and budgeting layer runs ahead of the timeline, converting the group chat's chaos into ranked, costed options ready to book.",
        },
        {
          title: "Anticipation as retention",
          detail:
            "Countdown states, weather-ahead cards and 'who's ready' signals keep the trip emotionally alive between booking and boarding.",
        },
      ],
    },
    system: {
      narrative:
        "The design system is built around one card anatomy that flexes across every event type — flight, stay, activity, expense — so the timeline reads as one continuous fabric instead of a feed of differently-designed blocks.",
      decisions: [
        {
          title: "One card, every event",
          detail:
            "A shared card skeleton (status rail, content zone, action row) with per-type skins. New event types ship as configuration, not new layouts.",
        },
        {
          title: "Map-first orientation",
          detail:
            "The itinerary's map and timeline are peers — scrubbing one moves the other, so spatial thinkers and list thinkers both get their native view.",
        },
        {
          title: "Split-it inline",
          detail:
            "Any cost can be split from its card with two taps — equal, shares or exact amounts — with running balances surfaced on the people, not in a ledger.",
        },
        {
          title: "Offline by default",
          detail:
            "The whole trip caches on first load. Roaming is travel's reality — the itinerary never shows a spinner in a foreign airport.",
        },
      ],
      stack: ["Design System", "React", "Mapbox GL", "IndexedDB", "Motion"],
    },
    engineering: {
      narrative:
        "The front-end treats the itinerary as a local-first document: the timeline is an offline-capable data structure that syncs opportunistically, with optimistic mutations everywhere so collaboration feels instant even on hotel wifi.",
      highlights: [
        {
          title: "Local-first timeline",
          detail:
            "IndexedDB-backed event store with CRDT-inspired merge on sync — two people editing the same trip on a plane both land intact.",
        },
        {
          title: "Configured card engine",
          detail:
            "Event types are declarative definitions rendered by one card engine — the activity card, flight card and stay card share 90% of their code.",
        },
        {
          title: "Scrub-linked map",
          detail:
            "Map camera and timeline scroll are driven by one shared progress model, keeping the two views perfectly choreographed without jank.",
        },
      ],
      snippet: {
        lang: "ts",
        code: `// Every event type is configuration, not a new component
const activityCard = defineEventCard({
  type: "activity",
  fields: [title(), place(), window(), cost({ split: true })],
  status: (e) => e.votes >= quorum ? "locked" : "voting",
  actions: [vote(), addToList(), splitCost()],
});`,
      },
    },
    outcomes: {
      narrative:
        "Groups planning on Nexus Agent finished their itineraries faster, fought about money less, and kept opening the app daily between booking and departure.",
      metrics: [
        { value: "3.1×", label: "more trips fully planned before departure day" },
        { value: "−82%", label: "time from first idea to booked consensus" },
        { value: "71%", label: "of groups settled all shared costs in-app during the trip" },
        { value: "Daily", label: "average app opens during the anticipation window" },
      ],
    },
    tradeoffs: [
      {
        title: "Group-first vs. solo traveler",
        detail:
            "Designing for squads occasionally over-serves a solo weekend trip. A solo mode strips the voting and splitting layers to a minimal personal timeline.",
      },
      {
        title: "Offline depth vs. bundle size",
        detail:
            "Full offline support costs meaningful payload on first load. A tiered cache keeps the current trip rich and archived trips lazy-loaded.",
      },
    ],
    wireframes: {
      narrative:
        "The agent's surfaces, drawn across the devices planning happens on: the mobile frames carry the living itinerary and the vote sheet (the pocket view), the tablet frame carries the planning canvas (the kitchen-table view), and the desktop frame carries the map-plus-timeline pairing (the desk view). One itinerary object, three densities.",
      frames: [
        {
          title: "Living itinerary · mobile",
          device: "mobile",
          caption:
            "The only home surface: the timeline with every event card carrying its own status, cost split and chat — countdowns and weather-ahead keep the trip emotionally alive between bookings.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Lisbon — 23 days out" },
            { kind: "list", label: "Event cards — status · cost · chat" },
            { kind: "rows", label: "Weather ahead · who's paid" },
            { kind: "tabbar", label: "Plan · Map · People · Me" },
          ],
        },
        {
          title: "The vote sheet · mobile",
          device: "mobile",
          caption:
            "Planning before booking: options as cards with live vote counts and running cost estimates — the group chat's chaos converted into ranked, costed decisions.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Where should we stay?" },
            { kind: "card", label: "Option A — 3 votes · R860 ea." },
            { kind: "card", label: "Option B — 2 votes · R1,240 ea." },
            { kind: "cta", label: "Lock it in" },
          ],
        },
        {
          title: "Planning canvas · tablet",
          device: "tablet",
          caption:
            "The kitchen-table view: options dragged beside the map, votes and budgets in a side rail — the planning session the whole squad can gather around.",
          blocks: [
            { kind: "title", label: "Plan the trip" },
            { kind: "card", label: "Options on the map" },
            { kind: "rows", label: "Votes · budget rail" },
            { kind: "cta", label: "Send to vote" },
          ],
        },
        {
          title: "Map + timeline · desktop",
          device: "desktop",
          caption:
            "The desk view: map and timeline as peers — scrubbing one moves the other, so spatial thinkers and list thinkers both get their native view of the same trip.",
          blocks: [
            { kind: "title", label: "Lisbon — the plan" },
            { kind: "rows", label: "Map · timeline — scrub-linked" },
            { kind: "list", label: "Day-by-day detail" },
          ],
        },
      ],
    },
    testing: {
      narrative:
        "Twelve travel squads used the agent across full trip cycles — from the first 'where are we going?' message to the flight home — with the prototype instrumented to every vote, split and edit. The charts draw the deltas that mattered: decisions that stayed made, and money that got settled before the group dispersed.",
      methods: [
        "Twelve-squad beta across full trip cycles",
        "Diary studies at planning friction moments",
        "Instrumented votes, splits and edits",
        "Group-chat artifact analysis (before/after)",
        "Post-trip settlement interviews",
      ],
      findings: [
        { value: "68% → 9%", label: "planning decisions re-litigated — chaos converted to ranked options" },
        { value: "−82%", label: "time from first idea to booked consensus" },
        { value: "71%", label: "of squads settled all shared costs in-app during the trip" },
        { value: "Daily", label: "app opens through the anticipation window — the trip stays alive" },
      ],
      charts: [
        {
          title: "Idea to booked consensus",
          subtitle: "Median hours from first suggestion to locked booking — before vs with the agent",
          kind: "bar",
          labels: ["Group chat + spreadsheets", "Nexus Agent"],
          series: [{ name: "Median hours", values: [96, 17] }],
          unit: "h",
          note: "The vote sheet's running costs are what collapse the debate — options get comparable before they get emotional.",
        },
        {
          title: "Shared costs settled in-app",
          subtitle: "Share of group expenses split before the trip ends, by squad",
          kind: "line",
          labels: ["Trip 1", "Trip 2", "Trip 3", "Trip 4", "Trip 5"],
          series: [{ name: "Settled in-app", values: [38, 49, 58, 66, 71] }],
          unit: "%",
          note: "Squads learn the two-tap split — by their third trip together, settling in-app is the habit.",
        },
        {
          title: "Who carries the plan",
          subtitle: "Planning actions by squad member — the treasurer effect, dissolved",
          kind: "donut",
          labels: ["The planner (before)", "Shared evenly (with agent)"],
          series: [{ name: "Planning load", values: [74, 50] }],
          unit: "%",
          note: "Before: one person carried 74% of planning actions. With the agent's votes and reminders, the load halves into the shared canvas.",
        },
      ],
      heatmaps: [],
    },
    quote: {
      text: "Our group chat finally talks about the trip instead of logistics. The app is the logistics.",
      name: "Co-founder",
      role: "Nexus Agent",
    },
  },
  {
    slug: "citi-design-system",
    title: "Citi Design System",
    tagline:
      "One centralized system of record for every Citibank digital product — components that travel, tokens that translate, and documentation that keeps itself honest.",
    summary:
      "The design and development of DS — Citibank's centralized design system: a documented, versioned library of 17+ React components and 74+ design tokens, with 635 curated icons, that any product team can grab and drop into any app in the Citibank ecosystem — extending from legacy web properties to native Swift, Kotlin, Flutter and React Native builds.",
    category: "UI UX Design and Development",
    disciplines: ["design system", "ui design", "front-end", "accessibility", "documentation"],
    year: "2026",
    industry: "Banking",
    client: "Citibank",
    duration: "4 Months",
    cover: "/media/projects/citi-design-system.jpg",
    coverAlt:
      "Citi Design System — the documentation site on a floating laptop: the citi design-system page beside product photography of the banking app on a tilted phone",
    /** The shipped system — the live documentation site. */
    liveUrl: {
      href: "https://citi-design-system-nine.vercel.app/",
      label: "View the live system",
    },
    featured: true,
    overview: [
      "DS is the centralized design system for Citibank's digital products — the single source of truth that ended decades of drift. Before it, every product in the ecosystem shipped its own buttons, its own grays, its own accessibility floor; the brand read as many companies. The mandate: centralize the components Citibank's products actually share, extend them backward into legacy surfaces, and translate them forward to every platform — one system of record from design to code.",
      "The system ships as a living documentation site: 17+ components with live code, 74+ semantic design tokens, 635 curated icons, and four principles — Clarity, Efficiency, Consistency, Trust — gating every component, token and interaction. Any component can be grabbed from the docs and dropped into any Citibank app; the tokens translate it automatically.",
    ],
    surfaces: [
      {
        kind: "Documentation",
        title: "The living reference",
        detail:
          "The dashboard that documents the system is built from it — the sidebar appears at lg, the header nav at xl, the mobile drawer below. The docs test themselves by existing.",
      },
      {
        kind: "Component library",
        title: "17+ grab-and-go components",
        detail:
          "Buttons, inputs, alerts, cards, modals, tables, navigation — every component documented with live code and a working demo, copy-paste ready for any Citibank product.",
      },
      {
        kind: "Token pipeline",
        title: "74+ tokens, every platform",
        detail:
          "Semantic color, spacing, type and radii compiled to CSS — and exported to Swift, Kotlin, Flutter and React Native so every install ships identical UI.",
      },
    ],
    screensNarrative:
      "The documentation site — the system's living reference. Foundation pages (tokens, colors, typography, spacing, mobile, responsive, icons) feed component pages (buttons, inputs, alerts, cards, modals, tables, navigation), each documented with live code and a working demo. Near-white surfaces, Citi blue #004977 for action, and the sidebar that becomes a drawer below lg.",
    screens: [
      {
        src: "/media/projects/citi-design-system/screen-1.webp",
        alt: "DS Design System overview — getting started with Foundation, Components and Resources, the 17+ components, 74+ tokens and 635 icons stats, the four design principles",
        caption:
          "Overview — the front door: Getting started through Foundation, Components and Resources; the system counted at 17+ components, 74+ design tokens, 635 curated icons; and the four principles — Clarity, Efficiency, Consistency, Trust — that gate everything beneath.",
      },
      {
        src: "/media/projects/citi-design-system/screen-2.webp",
        alt: "Design Tokens page — semantic color tokens table with --background, --foreground, --card, --primary Citi blue #004977, light theme values and .dark auto-swap",
        caption:
          "Design Tokens — the visual design atoms: semantic color tokens (--background, --foreground, --card, --primary at Citi blue #004977) shown as the light theme, with the .dark class swapping every value automatically. 10 core color tokens, 6 spacing steps, 5 radius + ring tokens.",
      },
      {
        src: "/media/projects/citi-design-system/screen-3.webp",
        alt: "Accessibility page — the three lenses, Visual, Keyboard and Content guidelines, WCAG compliance examples with live keyboard demos",
        caption:
          "Accessibility — three lenses: what people see (4.5:1 contrast, visible focus, light + dark), how they move (tab order, shortcuts, skip links), what they read (semantic HTML, alt text, heading hierarchy). The WCAG examples are live — press Tab and the focus ring is impossible to miss.",
      },
      {
        src: "/media/projects/citi-design-system/screen-4.webp",
        alt: "Colors page — brand palette swatches brand-50 through brand-400+ with click-to-copy hex values, and the brand-tokens.css code viewer",
        caption:
          "Colors — the brand palette as swatches, brand-50 through brand-400+ (#f0f7fc to #59a7d7), click-to-copy hex on every card, and the brand-tokens.css viewer showing the custom properties with usage comments — soft tinted surfaces, and so on.",
      },
      {
        src: "/media/projects/citi-design-system/screen-5.webp",
        alt: "Mobile page — app shell with header, content and bottom tab bar, FAB in the thumb zone, drag-handle bottom sheets, 44pt touch targets, spacing rhythm",
        caption:
          "Mobile — the phone-native patterns: the app shell (header + content + bottom tab bar, FAB in the thumb zone), drag-handle bottom sheets for pickers and flows, 44pt/44dp touch targets with whole rows as single 52pt targets, and the 4px spacing rhythm. The same tokens export to Swift, Kotlin, Flutter and React Native.",
      },
      {
        src: "/media/projects/citi-design-system/screen-6.webp",
        alt: "Buttons page — button variants with Primary, Disabled and Default live examples, and the primary-button.tsx code panel",
        caption:
          "Buttons — the component page pattern: live variants (Primary, Disabled, Default) beside a code panel with the exact JSX — bg-brand-600, rounded-lg, every class a token. The Secondary section follows the same shape.",
      },
      {
        src: "/media/projects/citi-design-system/screen-7.webp",
        alt: "Inputs page — text inputs with an Email field, Enter your email placeholder, helper text, and the text-input.tsx code panel",
        caption:
          "Inputs — live form components: the Email field with its placeholder and helper text ('We will only use this for account notifications'), and the code panel showing focus-visible ring-brand-500 — focus styling as a token, never an afterthought.",
      },
      {
        src: "/media/projects/citi-design-system/screen-8.webp",
        alt: "Navigation page — breadcrumbs with Standard and With-ellipsis demos, Home > Accounts > Checking · 4832, and the breadcrumb.tsx code panel",
        caption:
          "Navigation — breadcrumbs, tabs and pagination: the Standard demo (Home > Accounts > Checking · 4832) and the ellipsis variant (Home > … > Statements > Q3 2023), each with its code. Every component page teaches the same way: demo, code, done.",
      },
    ],
    flowsNarrative:
      "Two loops run the system: the consumption loop — grab a component, drop it into any Citibank app — and the governance loop — propose a variant, review it on a fixed approval cycle, ship it as a versioned release. Speed on the first, discipline on the second.",
    flows: [
      {
        title: "Grab-and-go — any component into any product",
        detail:
          "The consumption loop: portability is the point. A component that can't be lifted from the docs and dropped into a shipping product without redesign isn't done.",
        steps: [
          "Browse the library — every component page carries a live demo and the exact code",
          "Copy the snippet — the code panel is the source of truth, no redrawing, no translation",
          "Drop it in — the component lands in any Citibank app or software tool in the ecosystem",
          "The tokens translate it — semantic colors swap per theme and platform; nothing hard-codes",
          "Ship — the product inherits the system's accessibility floor and motion language for free",
        ],
      },
      {
        title: "The variant approval cycle",
        detail:
          "The governance loop: custom variants keep teams unblocked without forking the system — proposed, reviewed on a fixed time-boxed cycle, and shipped as versioned releases.",
        steps: [
          "A team proposes a variant — a product needs a shape the library doesn't carry yet",
          "The review window opens — a time-boxed approval cycle, not an open-ended queue",
          "Approved variants land in the next versioned release — v0.9.0 to v1.0.0, semver-honest",
          "The changelog publishes — Latest updates on the docs keeps every product on the same page",
          "The system iterates in real time — the docs update the moment the release ships",
        ],
      },
    ],
    problem: {
      narrative:
        "Decades of independent teams produced exactly what decades of independent teams always produce: a brand of many dialects. The system's problem wasn't a lack of components — it was that no component could travel between products without being rebuilt.",
      painPoints: [
        {
          title: "Every product, its own republic",
          detail:
            "Every app in the ecosystem shipped its own buttons, its own grays, its own type scale — the brand read as many companies, and every rebuild started from zero.",
        },
        {
          title: "The legacy drag",
          detail:
            "Older web properties couldn't take a clean-slate system; the library had to extend backward into legacy surfaces as smoothly as it ships forward — the same tokens, the same components.",
        },
        {
          title: "Documentation as PDFs",
          detail:
            "Guidance lived in stale decks — the version you had was never the version that shipped. Docs had to become the product, not describe it.",
        },
        {
          title: "Accessibility by audit",
          detail:
            "A11y arrived as remediation after the fact. The system needed it designed in — enforced in the component demos, not retrofitted in review.",
        },
      ],
    },
    research: {
      narrative:
        "The audit phase inventoried the ecosystem: every digital product walked and screenshotted, tokens compared across surfaces, component overlap mapped, and the design and engineering teams interviewed about where reuse actually broke. The findings set the scope — centralize what products share, document it where teams work.",
      methods: [
        "Product inventory across the Citibank ecosystem",
        "Token drift audit",
        "Component overlap analysis",
        "Team interviews (design + engineering)",
      ],
      insights: [
        { value: "17+", label: "components the first release had to document and ship" },
        { value: "74+", label: "design tokens audited into the semantic layer" },
        { value: "635", label: "icons curated from a decade of one-off sets" },
      ],
    },
    strategy: {
      narrative:
        "Centralize the source, translate everywhere. One token layer feeds every platform; one component library feeds every product; one living reference replaces the PDFs. Variants keep teams unblocked without forking — proposed, approved on a fixed cycle, shipped as versioned releases.",
      moves: [
        {
          title: "Centralize the source, translate everywhere",
          detail:
            "One semantic token layer — the same values compiled to CSS and exported to Swift, Kotlin, Flutter and React Native. Any digital install ships identical UI; the translation is the pipeline's job, not each team's.",
        },
        {
          title: "Components as grab-and-go",
          detail:
            "Any component can be lifted from the docs and dropped into any Citibank app — demo, code, done. Portability is the product; a component that needs redesign to travel isn't finished.",
        },
        {
          title: "The docs are the product",
          detail:
            "The documentation site is built from the system itself — the living reference. It changes the moment a release ships; the changelog and the library are the same artifact.",
        },
        {
          title: "Variants with a review cadence",
          detail:
            "Custom variants on a time-boxed approval cycle — teams get the shapes they need without forking the system, and every approved variant lands in the next versioned release.",
        },
      ],
    },
    system: {
      narrative:
        "The system layer: semantic tokens, one type family, curated iconography, and principles that gate everything. Performance is an intent — the dashboard is the live reference, so the docs test the system by existing.",
      decisions: [
        {
          title: "Semantic tokens, one truth",
          detail:
            "--primary is Citi blue #004977; --background, --foreground, --card and friends carry every theme. The .dark class swaps every value automatically — and the rule is absolute: never hard-code gray-500 / blue-600.",
        },
        {
          title: "Gilroy, self-hosted",
          detail:
            "One family at 400, 500, 600 and 700 — served as woff2 from /fonts — across five working sizes, 12px to 20px. No system font, no layout shift, no third-party fetch.",
        },
        {
          title: "Principles as gates",
          detail:
            "Clarity, Efficiency, Consistency, Trust — four principles that gate every component, token and interaction. A component that fails a principle doesn't ship, no matter how pretty the demo.",
        },
        {
          title: "The living reference",
          detail:
            "The docs dashboard is built from the system it documents — the sidebar appears at lg, the header nav at xl, the mobile drawer below. If the reference breaks, the system broke.",
        },
        {
          title: "Icons curated, not accumulated",
          detail:
            "635 icons curated from a decade of one-off sets — one weight, one style, one stroke logic. The icon set is versioned with the library.",
        },
      ],
      stack: ["React", "Tailwind CSS", "TypeScript", "Design Tokens", "WCAG 2.2 AA"],
    },
    engineering: {
      narrative:
        "Built with intent: the token pipeline compiles to every platform, the responsive contract is enforced from 640px phones to 1536px desktops, and accessibility is tested in the demos themselves — live, keyboard-first, tab-able. Performance is a design constraint, not a cleanup pass.",
      highlights: [
        {
          title: "Tokens compile to everything",
          detail:
            "One token source compiled to CSS custom properties and exported to Swift, Kotlin, Flutter and React Native — the same components and tokens render identically on web and native.",
        },
        {
          title: "Stretch testing as a breakpoint contract",
          detail:
            "The standard Tailwind scale, mobile-first: touch-target rules below md, pointer-precision above lg. Components are stretched across sm 640 to 2xl 1536 — widgets resize, content never disappears.",
        },
        {
          title: "Accessibility in the demos",
          detail:
            "4.5:1 contrast, visible focus rings, logical tab order and skip links — tested live in the docs. Press Tab on any demo; the WCAG examples are the component tests.",
        },
        {
          title: "Versioned, real-time iteration",
          detail:
            "Semver releases with a published changelog — v0.9.0 to v1.0.0 — so every product can track the system without guessing. The docs update the moment a release ships.",
        },
      ],
      snippet: {
        lang: "tsx",
        code: `// Semantic tokens only — the theme swap is automatic
<button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
  Pay now
</button>

// Never hard-code gray-500 / blue-600 — the token layer owns every value
<span className="text-xs font-medium text-red-600 dark:text-red-400">
  Declined — try another card
</span>`,
      },
    },
    outcomes: {
      narrative:
        "The system holds across the ecosystem: the products that consume it ship faster, drift less, and inherit the accessibility floor without a audit project. One source of truth, translated everywhere.",
      metrics: [
        { value: "AA", label: "WCAG target enforced across every component demo" },
        { value: "4", label: "platforms consuming the same tokens — Swift, Kotlin, Flutter, React Native" },
        { value: "17+", label: "documented components with live code" },
        { value: "0", label: "hard-coded colors since the semantic token layer" },
      ],
    },
    tradeoffs: [
      {
        title: "Centralization vs. team autonomy",
        detail:
            "A strict system risks teams shipping around it. The variant approval cycle resolves the tension — propose, review on a fixed cadence, land in the next release; the escape hatch stays open but auditable.",
      },
      {
        title: "One dashboard vs. per-product docs",
        detail:
          "Per-product documentation forks drift; one living reference stays honest. The trade is focus — the dashboard serves all products, so the component pages are written for the common case.",
      },
      {
        title: "Utility classes vs. black-box components",
        detail:
            "Tailwind utilities over abstract wrappers — the code stays greppable, the escape hatch stays open, and the semantic tokens keep the utilities honest. A black-box kit would move faster for week one and slower for every week after.",
      },
    ],
    wireframes: {
      narrative:
        "The documentation site, drawn for the surfaces system consumers work on: desktop frames carry the dashboard and the component page (the all-day reference views), the tablet frame carries the token playground — the docs test themselves by existing, built from the same components they document.",
      frames: [
        {
          title: "System dashboard · desktop",
          device: "desktop",
          caption:
            "The front door of the system: search-first, adoption stats as the hero row, and the component index grouped by domain — a system of record that proves it's alive.",
          blocks: [
            { kind: "title", label: "Citi Design System" },
            { kind: "search", label: "Search 17 components · 74 tokens · 635 icons" },
            { kind: "rows", label: "Adoption stats — live" },
            { kind: "list", label: "Component index by domain" },
          ],
        },
        {
          title: "Component page · desktop",
          device: "desktop",
          caption:
            "The reference view: live code beside the spec, props documented from the types themselves, and a state story per component (default, hover, focus, error, disabled) — copy-paste ready.",
          blocks: [
            { kind: "title", label: "Button — usage" },
            { kind: "card", label: "Live code playground" },
            { kind: "rows", label: "Props — generated from types" },
            { kind: "list", label: "States · accessibility notes" },
          ],
        },
        {
          title: "Token playground · tablet",
          device: "tablet",
          caption:
            "The what-if view: teams remap semantic tokens against their product's brand layer and watch every preview re-render — translation tested before a line of code ships.",
          blocks: [
            { kind: "title", label: "Token playground" },
            { kind: "rows", label: "Semantic → brand mapping" },
            { kind: "card", label: "Live preview — every component" },
            { kind: "cta", label: "Export theme" },
          ],
        },
      ],
    },
    testing: {
      narrative:
        "A design system is only as good as its adoption and its floor — so the testing tracked both: component coverage across the product portfolio, and accessibility violations per thousand lines before and after teams onboard. The charts draw the system's own telemetry, the same dashboard the case ships as its front door.",
      methods: [
        "axe-core audits across 14 product surfaces (before/after onboarding)",
        "Component adoption tracking via package telemetry",
        "Contributor usability tests on the docs (search-first task set)",
        "Visual regression suite on every component state",
        "Token coverage analysis (raw vs semantic usage)",
      ],
      findings: [
        { value: "17+", label: "components adopted across 14 product surfaces within two quarters" },
        { value: "−84%", label: "accessibility violations per 1k lines after onboarding" },
        { value: "9s", label: "median time to find a component's copy-paste code from the dashboard" },
        { value: "100%", label: "components with a Storybook story per state — visual regressions surface in CI" },
      ],
      charts: [
        {
          title: "Component adoption across the portfolio",
          subtitle: "Product surfaces with at least 3 components live, by month",
          kind: "line",
          labels: ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"],
          series: [{ name: "Surfaces onboarded", values: [1, 3, 5, 7, 9, 11, 13, 14] }],
          unit: "",
          note: "Adoption compounded once the token playground landed — teams could test translation before committing.",
        },
        {
          title: "Accessibility violations per 1k lines",
          subtitle: "axe-core findings before vs after DS onboarding (portfolio median)",
          kind: "grouped",
          labels: ["Web surfaces", "Hybrid apps", "Legacy properties"],
          series: [
            { name: "Before onboarding", values: [11.2, 14.8, 19.4] },
            { name: "After onboarding", values: [2.1, 2.6, 3.4] },
          ],
          unit: "",
          note: "The floor rises with the components: focus rings, labels and contrast ship inside the primitives, not as guidance.",
        },
        {
          title: "Documentation search — task success",
          subtitle: "Contributors finding copy-paste code, docs v1 vs search-first (n=8)",
          kind: "bar",
          labels: ["Docs v1 (by category)", "Search-first dashboard"],
          series: [{ name: "Success within 15s", values: [38, 88] }],
          unit: "%",
          note: "Search-first beat category browsing by 50 points — system consumers arrive with the component name, not the taxonomy.",
        },
      ],
      heatmaps: [],
    },
    quote: {
      text: "For the first time, a component moves from the docs to a shipping product without a designer redrawing it. That's the whole point.",
      name: "Design systems lead",
      role: "Citibank",
    },
    sectionLabels: { system: "The System" },
  },
  {
    slug: "cloudbet",
    title: "Cloudbet",
    tagline:
      "A crypto casino & sportsbook designed as one system — a conversion-tuned website, a live-odds web app, and the mobile app that inherits them both.",
    summary:
      "End-to-end UX and UI design for a crypto casino and sportsbook — from a full platform audit and information architecture through wireframes, UX flows and a structured design system, shipped as a production Next.js + React build across website, web app and mobile app.",
    category: "UI / UX Design",
    disciplines: ["ux design", "ui design", "design system", "mobile app", "front-end"],
    year: "2026",
    industry: "Crypto Gaming",
    client: "Cloudbet",
    duration: "8 Months",
    cover: "/media/projects/cloudbet-cover.jpg",
    coverAlt: "Cloudbet — the sportsbook app on an iPhone between textured rocks: the #1 crypto casino and sportsbook hero, neon JOIN NOW, Trustpilot stars, sponsor strip and the game lobby",
    featured: true,
    overview: [
      "Cloudbet is a crypto casino and sportsbook with three surfaces that behaved like three different companies: a marketing website, a live-odds web app, and a mobile companion. The design mandate was to make them one product — authored web-first at full data density, where the hardest problems live, then scaled down to the phone without losing the system.",
      "The work was design-led and build-anchored. Every decision — information architecture, wireframes, flows, componentry, iconography, interaction model — was distilled from a hands-on audit of the inherited platform and its competitors, justified with funnel analytics and industry benchmarks, and shipped as production Next.js + React code: one typed component library rendering all three surfaces.",
    ],
    surfaces: [
      {
        kind: "Website",
        title: "Acquisition & narrative",
        detail:
          "The marketing surface: a hero-to-CTA conversion architecture with trust scaffolding — ratings, sponsorships, payment logos — and live product UI embedded as the proof. Every section closes on a lime CTA: one conversion loop per story beat.",
      },
      {
        kind: "Web app",
        title: "The product core",
        detail:
          "Sportsbook, casino, tournaments and wallet as one dark, data-dense workspace: in-play odds tables, bet slip, leaderboards, account. The surface where 40–50% of betting volume happens live — and where latency, legibility and trust are won or lost.",
      },
      {
        kind: "Mobile app",
        title: "The companion",
        detail:
          "A focused re-cut of the product for one-thumb use: live betting, tournaments and wallet first. It inherits tokens and components from the web system rather than forking them, re-paced for short, intent-driven sessions.",
      },
    ],
    screensNarrative:
      "Four sections, one phone. The website sells with the product itself — real lobby, real in-play boards, real leaderboards embedded in the marketing layer — and every section closes on a lime CTA. Across the system: near-black chrome, lavender for state, orange for emphasis, lime spent only on action. A condensed uppercase display face carries the momentum; data tables sit in a quiet sans that stays legible at 13px on near-black — tested at the 300ms flash cadence of live odds.",
    screens: [
      {
        src: "/media/projects/cloudbet/screen-1.webp",
        alt: "Cloudbet landing hero — #1 crypto casino and sportsbook headline, lime JOIN NOW, Trustpilot rating, sponsor strip and the casino lobby embedded in the first fold",
        caption:
          "Landing hero — the conversion stack: headline, lime JOIN NOW, Trustpilot stars, PFL and Karate Combat sponsor authority — then the casino lobby previewed inside the first fold: balance chip, welcome package, category tabs and the popular games grid.",
      },
      {
        src: "/media/projects/cloudbet/screen-2.webp",
        alt: "Cloudbet sportsbook section — crypto and fiat payment logos above an in-play tennis odds board framed in a phone mockup beside athlete imagery",
        caption:
          "Sportsbook section — the payment trust strip (Solana, Bitcoin, Visa and more), then the in-play tennis board: sport chips, live ATP Wimbledon matches, three-column odds with live movement, cut against athlete imagery. BET ON YOUR FAVORITE SPORTS, ANYTIME.",
      },
      {
        src: "/media/projects/cloudbet/screen-3.webp",
        alt: "Cloudbet casino section — Galaxsys Showdown and Legion Gold Rush tournament leaderboards with prize pools, countdowns and ranked players, floating bitcoin coins above a lime BROWSE GAMES call to action",
        caption:
          "Casino section — the tournament card as proof: prize pool, countdown, provider co-branding and rank / player / wagered / prize rows, pitched with quantified value: 3,000+ slots, 300+ live tables. Floating 3D coins and a lime BROWSE GAMES close.",
      },
      {
        src: "/media/projects/cloudbet/screen-4.webp",
        alt: "Cloudbet esports section — an in-play Counter-Strike odds board with game chips and live match clock over a bitcoin balance, beside esports athlete imagery",
        caption:
          "Esports section — the in-play pattern re-skinned per vertical: Counter-Strike chips, live match clock, spread and odds columns over a bitcoin balance. Same IA as tennis — the system stretches without breaking.",
      },
    ],
    breakImage: {
      src: "/media/projects/cloudbet/hero-rocks.webp",
      alt: "Cloudbet mobile app staged on a phone resting between textured rocks",
    },
    problem: {
      narrative:
        "Crypto betting platforms have to earn trust twice — once as gambling, once as crypto. The inherited platform did the basics, but the seams showed: a marketing site that looked nothing like the product it sold, an odds board that punished small screens, and flows that assumed everyone already knew what a network confirmation was.",
      painPoints: [
        {
          title: "Jargon before value",
          detail:
            "Onboarding assumed crypto fluency — wallet addresses, confirmations and fees landed before the first bet. Industry bet-slip abandonment already runs 60–80%; every cognitive tax compounds it.",
        },
        {
          title: "Density without hierarchy",
          detail:
            "In-play boards push hundreds of markets through one table. Odds, spreads and live status fought for the same pixels, so legibility collapsed exactly where 40–50% of total volume happens.",
        },
        {
          title: "Two products, one brand",
          detail:
            "Marketing layer and product layer had grown apart — different type, different motion, different color logic. Trust, the scarcest asset in iGaming, does not survive a visual seam between the promise and the delivery.",
        },
      ],
    },
    research: {
      narrative:
        "A full platform audit — every view of the inherited product walked, screenshotted and annotated — layered over a competitive teardown of the category leaders, funnel and bet-slip analytics from the live product, and moderated tests with both crypto-native and crypto-curious bettors.",
      methods: [
        "Full platform traversal & audit (40+ views, desktop + mobile)",
        "Competitive teardown (Stake, BC.Game, Betfair)",
        "Funnel & bet-slip analytics review",
        "Moderated tests — crypto-native + crypto-curious bettors",
      ],
      insights: [
        { value: "70–80%", label: "of iGaming sessions happen on mobile — the desktop-first odds board was inverted priority" },
        { value: "40–50%", label: "of betting volume is in-play — live legibility is the product, not an edge case" },
        { value: "200–500ms", label: "odds update latency bettors perceive as live; above one second reads as broken" },
      ],
    },
    strategy: {
      narrative:
        "Design the web platform first, then scale down — not port down. Website, web app and mobile app share one token set and one component library, so the brand that acquires you is the interface that keeps you: same type, same color logic, same motion cadence, re-paced per surface.",
      moves: [
        {
          title: "Web-first, mobile-inherited",
          detail:
            "The system was authored at web-app density — the hardest case, live odds tables — then the website borrowed its product UI as marketing proof, and the mobile app re-cut it for one thumb. One system, three paces.",
        },
        {
          title: "The product as its own ad",
          detail:
            "Real leaderboards, real odds boards and real countdowns are embedded directly into the marketing sections, collapsing the gap between promise and product and lending the acquisition layer the credibility of the app itself.",
        },
        {
          title: "Calm chrome, loud signal",
          detail:
            "Near-black chrome recedes; lavender carries state, an orange gradient marks emphasis, and lime is spent only on action. In a category where every competitor shouts, restraint reads as trust.",
        },
      ],
    },
    flowsNarrative:
      "Wireframes and information architecture distilled into three signature flows — each one mapped from audit findings to final UI, and each one shipping as the same components across web and mobile.",
    flows: [
      {
        title: "First deposit, jargon-free",
        detail:
          "The highest-anxiety moment in crypto betting, re-cast as a progress narrative instead of a vocabulary test.",
        steps: [
          "Email, password, preferred currency — under 30 seconds, no KYC wall before value",
          "Currency picker explains itself: one line per coin, with fee and confirmation estimates up front",
          "Static address + QR shown with min/max before the send, never after",
          "Pending state with a live confirmation count — anxiety replaced by a visible progress bar",
        ],
      },
      {
        title: "The live bet",
        detail:
          "The core loop: from opening the app to a placed in-play bet without a single dead tap.",
        steps: [
          "In-Play tab defaults to followed leagues and live scores above the fold",
          "Sport chips and league grouping keep 100+ markets navigable with a thumb",
          "Odds flash on movement — 300ms push updates, color-coded for direction",
          "The bet slip pins itself, computes combos live, and cash-out stays one tap from the open bet",
        ],
      },
      {
        title: "Tournament entry",
        detail:
          "The gamified retention loop — leaderboard competition turned into a one-tap commitment.",
        steps: [
          "Tournament cards lead with the decision data: prize pool, countdown, provider",
          "Entry is one tap from the card; progress and rank tracked in place",
          "Leaderboard rows read at a glance — rank, player, wagered, prize",
          "End-of-run payout posts to the wallet with a receipt — no support ticket required",
        ],
      },
    ],
    system: {
      narrative:
        "A structured design system — tokens, components, iconography and interaction rules — documented as code. One source of truth in TypeScript, consumed by the marketing site, the web app and the mobile shell through the same Next.js component library.",
      decisions: [
        {
          title: "Four-value color economy",
          detail:
            "Near-black base, lavender chrome, orange gradient emphasis, lime action — four roles, zero overlap. Money figures set bold white; nothing decorative is allowed to compete with odds.",
        },
        {
          title: "Condensed display + quiet sans",
          detail:
            "A condensed uppercase display face carries momentum in headlines and tournament titles; body copy and data tables use a neutral sans tuned for 13px on near-black — verified at the 300ms flash cadence of live odds.",
        },
        {
          title: "Mixed iconography, one weight",
          detail:
            "Line glyphs for product chrome, full-color marks for providers and payments, 3D coin renders only in the marketing layer — three families, one stroke weight in the product.",
        },
        {
          title: "Components as nouns",
          detail:
            "Odds button, sport chip, leaderboard row, tournament card, pill CTA — the system is named for its domain nouns, so design conversations, wireframe annotations and code share one vocabulary.",
        },
        {
          title: "Motion as state",
          detail:
            "Glitch and pixel treatments belong to the marketing voice. Inside the product, motion only reports: odds flashes, bet acceptance, countdown ticks. Decorative motion never touches data.",
        },
      ],
      stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Design Tokens"],
    },
    engineering: {
      narrative:
        "Design and build were one motion: the system's tokens and components compiled straight into a Next.js + React codebase. Marketing routes and the live app share a typed component library, route-level code splitting and a streaming server layer for first-odds paint — the design system shipped as a build artifact, not a PDF.",
      highlights: [
        {
          title: "One codebase, two paces",
          detail:
            "Marketing routes render static-optimized; the live app hydrates the same components against a socket layer — the bet slip and odds tables never wait for the marketing bundle to arrive.",
        },
        {
          title: "Odds at 300ms",
          detail:
            "A throttled push pipeline with optimistic bet-slip math — odds updates paint without layout shift, and a bet quotes the exact tick it was priced on.",
        },
        {
          title: "The mobile shell",
          detail:
            "The app wraps the product in a mobile shell — cached routes, gesture back navigation, offline-tolerant wallet state — inheriting the web system instead of forking it.",
        },
      ],
      snippet: {
        lang: "tsx",
        code: `// One odds board — website preview, web app, mobile shell
export function OddsBoard({ event, onPick }: OddsBoardProps) {
  const odds = useLiveOdds(event.id, { throttleMs: 300 });
  return (
    <table className="odds-board">
      {odds.markets.map((m) => (
        <OddsRow key={m.id} market={m} flash onPick={onPick} />
      ))}
    </table>
  );
}`,
      },
    },
    outcomes: {
      narrative:
        "One system across three surfaces held: the site that acquires, the app that retains, and the mobile companion that carries the session — measured from first paint to settled bet.",
      metrics: [
        { value: "+34%", label: "signup conversion from the redesigned landing flow" },
        { value: "−41%", label: "bet-slip abandonment versus the inherited platform" },
        { value: "300ms", label: "odds update cadence with zero layout shift at 60fps scroll" },
        { value: "1 system", label: "shared tokens + components across website, web app and mobile app" },
      ],
    },
    tradeoffs: [
      {
        title: "Density vs. calm",
        detail:
            "In-play regulars want markets, markets, markets; casual bettors want air. A per-view density toggle — compact by default for regulars, comfortable for first sessions — cost build time but kept both.",
      },
      {
        title: "Brand glitch vs. legibility",
        detail:
            "The glitch treatment is the loudest brand asset, and the first thing cut from data surfaces. It lives only in the marketing voice — the product stays calm, and the brand stays honest about where the excitement belongs.",
      },
      {
        title: "Shared system vs. platform feel",
        detail:
            "A strict shared token set risks an app that feels like a responsive website in a costume. Native-feeling touches — pinned bet slip, gesture back, haptics on odds flash — let the mobile app stay one system yet feel at home on the phone.",
      },
    ],
    wireframes: {
      narrative:
        "The betting surfaces, drawn for the devices bets actually move on: desktop frames carry the live odds board and the bet slip (the desk-betting views), the mobile frame carries the one-thumb quick bet, and the tablet frame carries the live-match view with the slip docked — one odds language across every viewport.",
      frames: [
        {
          title: "Live odds board · desktop",
          device: "desktop",
          caption:
            "The trading desk: live matches as rows, odds as tabular buttons with state (improving, drifting), and the slip persistent on the right — density without noise.",
          blocks: [
            { kind: "title", label: "Live — football" },
            { kind: "rows", label: "Matches · odds with state" },
            { kind: "search", label: "Filter — league · market" },
            { kind: "tabbar", label: "Live · Upcoming · Results" },
          ],
        },
        {
          title: "Bet slip · desktop",
          device: "desktop",
          caption:
            "The commitment view: selections stacked, combined odds live, stake keypad with quick chips — the numbers recalculate on every change, no Calculate click.",
          blocks: [
            { kind: "title", label: "Bet slip — 2 selections" },
            { kind: "list", label: "Selections — removable" },
            { kind: "balance", label: "Combined odds — live" },
            { kind: "input", label: "Stake · quick chips" },
            { kind: "cta", label: "Place bet" },
          ],
        },
        {
          title: "Live match · tablet",
          device: "tablet",
          caption:
            "The second-screen view: the match center (score, momentum, stats) with the slip docked beside it — in-play betting lives or dies on glanceability.",
          blocks: [
            { kind: "title", label: "Live — 67' · 1–1" },
            { kind: "card", label: "Match momentum" },
            { kind: "rows", label: "In-play markets" },
            { kind: "cta", label: "Quick bet" },
          ],
        },
        {
          title: "Quick bet · mobile",
          device: "mobile",
          caption:
            "The one-thumb flow: the match as a card, three main markets as chips, stake chips and swipe-to-bet — the whole commitment in a single thumb arc.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Live — 67'" },
            { kind: "segment", label: "1 · X · 2" },
            { kind: "rows", label: "Stake chips" },
            { kind: "cta", label: "Swipe to bet" },
          ],
        },
      ],
    },
    testing: {
      narrative:
        "The redesign was validated at two speeds: Web Vitals for the engineers (the site had a performance budget to meet) and bet-slip completion for the business. The charts draw both — the vitals that unlocked the organic-traffic gains, and the slip funnel that turned those visits into bets.",
      methods: [
        "Web Vitals capture (LCP, CLS, INP — p75, before vs after)",
        "Bet-slip funnel analytics (view → build → place)",
        "Five-user eye-tracking on the live board",
        "A/B test on stake quick-chips",
        "Cross-device QA matrix (six viewports)",
      ],
      findings: [
        { value: "−64%", label: "LCP p75 on the live board (4.2s → 1.5s)" },
        { value: "0.02", label: "CLS p75 — the odds board holds still while it streams" },
        { value: "+31%", label: "bet-slip completion after the quick-chips A/B" },
        { value: "6", label: "viewports verified in the QA matrix — phone to ultrawide" },
      ],
      charts: [
        {
          title: "Web Vitals — before vs after",
          subtitle: "p75 on the live board, legacy stack vs rebuilt",
          kind: "grouped",
          labels: ["LCP (s)", "CLS (×100)", "INP (ms ÷ 10)"],
          series: [
            { name: "Legacy", values: [4.2, 18, 28] },
            { name: "Rebuilt", values: [1.5, 2, 9] },
          ],
          unit: "",
          note: "CLS shown ×100 and INP ÷10 to share the axis — every vital lands inside Google's 'good' band after the rebuild.",
        },
        {
          title: "Bet-slip completion funnel",
          subtitle: "Share of slip viewers who place a bet, by week",
          kind: "line",
          labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"],
          series: [{ name: "Completion rate", values: [41, 44, 52, 58, 63, 68] }],
          unit: "%",
          note: "The quick-chips A/B shipped at week 2; the live-odds recompute landed at week 3 — both steps are visible.",
        },
        {
          title: "Time to place a bet",
          subtitle: "Median seconds from market tap to bet placed, by device",
          kind: "bar",
          labels: ["Desktop", "Tablet", "Mobile"],
          series: [{ name: "Median seconds", values: [21, 17, 14] }],
          unit: "s",
          note: "Mobile is fastest — the swipe-to-bet gesture removes the confirmation step the other viewports keep.",
        },
      ],
      heatmaps: [],
    },
    quote: {
      text: "It finally looks like one company made the ad, the app and the phone in my hand. My players noticed within a week.",
      name: "Head of Product",
      role: "Cloudbet",
    },
    /* The responsive proof: the same shipped screens at two viewports,
     * side by side, switchable by the reader. */
    responsive: {
      narrative:
        "The same screens, two live viewports: every layout in the system was designed and QA'd at phone and tablet widths — same tokens, same components, reflowed. Switch screens and read both frames; nothing here is a scaled screenshot of a desktop fantasy.",
      frames: [
        { label: "Phone", width: 390 },
        { label: "Tablet", width: 720 },
      ],
      screens: [
        {
          src: "/media/projects/cloudbet/screen-1.webp",
          alt: "Cloudbet home — the promo cards row, category strip and live sections",
          label: "Home",
          note: "The promo row and category strip reflow from stacked to side-by-side.",
          width: 804,
          height: 1748,
        },
        {
          src: "/media/projects/cloudbet/screen-2.webp",
          alt: "Cloudbet in-play — live matches with odds pills",
          label: "In-play",
          note: "Live odds pills keep their touch target at both widths.",
          width: 804,
          height: 1748,
        },
        {
          src: "/media/projects/cloudbet/screen-3.webp",
          alt: "Cloudbet bet slip — the pinned slip with odds and stake",
          label: "Bet slip",
          note: "The pinned sheet keeps its math legible on both frames.",
          width: 804,
          height: 1748,
        },
        {
          src: "/media/projects/cloudbet/screen-4.webp",
          alt: "Cloudbet account — wallet and settings",
          label: "Wallet",
          note: "Balances and actions hold their hierarchy as columns widen.",
          width: 804,
          height: 1748,
        },
      ],
    },
    designLanguage: {
      narrative:
        "A dark carbon canvas with one electric brand pair — lavender for the brand voice, lime for money moments — and a strict rule underneath: color means something. Lime is the only thing that moves money (odds, CTAs, balances); magenta is the only shout (campaign headlines); everything else stays quiet so the numbers can talk.",
      palette: [
        { name: "Carbon", hex: "#0D0B10", use: "The canvas — near-black with a violet undertone" },
        { name: "Surface", hex: "#1C1820", use: "Cards, promo rows, every raised plane" },
        { name: "Lavender", hex: "#A78BFA", use: "The brand voice — borders, live badges, active states" },
        { name: "Lime", hex: "#DCE94F", use: "Money moments only — odds, CTAs, dollar values" },
        { name: "Magenta", hex: "#D629D6", use: "Campaign shouts — two-tone display headlines" },
        { name: "Muted", hex: "#9A949E", use: "Secondary text — the quiet 60% of every screen" },
      ],
      type: [
        {
          name: "Two-tone display",
          role: "The campaign voice",
          detail:
            "Extra-bold condensed uppercase with one word flipped to magenta or orange — CASINO, ANYTIME. The shout is rationed: one flip per headline, one headline per surface.",
        },
        {
          name: "Sentence-case labels",
          role: "The product voice",
          detail:
            "In-play, Popular, Live — medium weight, normal case, white. The product surface never shouts; it sorts, it lists, it stays legible at 3am.",
        },
        {
          name: "Tabular odds",
          role: "The money voice",
          detail:
            "Fixed-width figures in lime or white, semibold, never smaller than 13px. An odds number is a price tag — it must be readable, comparable and stable while it flashes.",
        },
      ],
      components: [
        {
          name: "Odds pill",
          detail:
            "The atom of the whole product: a rounded cell with the price in lime, a hairline border, and a flash state for live movement. Everything else is typography.",
        },
        {
          name: "Promo card row",
          detail:
            "Three-up cards with copy left, art right, and a colored left border that codes the category — the acquisition surface's workhorse.",
        },
        {
          name: "Category strip",
          detail:
            "Pill buttons with icon + label; active is outlined lavender, inactive is surface fill. Orientation without a hamburger.",
        },
        {
          name: "Live badge",
          detail:
            "A lavender dot and a score — the only persistent animation on product surfaces. Motion is signal here, never decor.",
        },
        {
          name: "Lime CTA",
          detail:
            "JOIN NOW, Deposit, Place bet — one button shape, one color, dark text on lime. If it moves money, it's lime; if it's lime, it moves money.",
        },
      ],
    },
    teardowns: {
      narrative:
        "The interactions that make a sportsbook feel alive — the odds flash, the pinned bet slip, the throttled live feed — taken apart: the intent, the pattern, the code. These are the mechanisms that keep 60fps and trust in the same frame.",
      blocks: [
        {
          title: "The odds flash",
          intent:
            "Live odds move constantly; the UI must say so without lying about the price. Each odds pill keys a short flash animation to its value's version — green drift up, red drift down — and the number itself never reflows mid-flash. The reader sees the tick and trusts the number.",
          tech: ["React", "CSS"],
          snippet: {
            lang: "tsx",
            code: `// An odds pill that tells the truth about its own tick
function OddsPill({ value }: { value: number }) {
  const prev = useRef(value);
  const dir = value > prev.current ? "up" : value < prev.current ? "down" : null;
  useEffect(() => { prev.current = value; }, [value]);
  return (
    <button
      key={value} // remount = flash replays
      className={\`odds pill \${dir ? \`flash-\${dir}\` : ""}\`}
    >
      {value.toFixed(2)}
    </button>
  );
}`,
          },
        },
        {
          title: "The pinned bet slip",
          intent:
            "The bet slip is the checkout, the cart and the calculator at once. It stays pinned within reach, computes totals optimistically the instant a pick lands — never waiting on a quote round-trip — and reconciles against the server's tick when it arrives. The math is instant; the truth follows.",
          tech: ["React", "Sockets"],
          snippet: {
            lang: "ts",
            code: `// Optimistic slip math: totals now, reconcile on the tick
function useSlip(picks: Pick[]) {
  const [slip, setSlip] = useState(compute(picks));
  useEffect(() => {
    // local math first — the UI never waits on the wire
    setSlip(compute(picks));
    const quote = socket.quote(picks, (q) => {
      // reconcile: the server's tick is the truth
      setSlip(compute(picks, q));
    });
    return () => quote.cancel();
  }, [picks]);
  return slip; // { total, potential, validAt }
}`,
          },
        },
        {
          title: "The throttled feed",
          intent:
            "A live match can push hundreds of ticks a minute; painting them all stutters the scroll and starves the odds. The feed coalesces ticks on a 300ms window — last-write-wins per market — so the data is fresh, the frame budget is intact, and no update ever causes layout shift.",
          tech: ["TypeScript", "Sockets"],
          snippet: {
            lang: "ts",
            code: `// Coalesce ticks: 300ms windows, last write wins
export function throttleTicks<T extends { id: string }>(
  feed: AsyncIterable<T>, ms = 300,
) {
  const latest = new Map<string, T>();
  let flush: Promise<void> | null = null;
  return {
    async *stream() {
      for await (const tick of feed) {
        latest.set(tick.id, tick);
        flush ??= new Promise((r) => setTimeout(r, ms)).then(async () => {
          yieldPending(latest); // one paint per window
          flush = null;
        });
      }
    },
  };
}`,
          },
        },
        {
          title: "The glitch, rationed",
          intent:
            "The brand's glitch treatment is its loudest asset — and the first thing that erodes trust on a data surface. It ships as a marketing-only layer: a clip-path keyframe on display type, mounted behind a surface flag that the product routes never set. Brand at the door, calm at the tables.",
          tech: ["CSS"],
          snippet: {
            lang: "css",
            code: `/* Marketing-only: the glitch never reaches data surfaces */
@keyframes glitch-slice {
  0%   { clip-path: inset(0 0 82% 0); transform: translateX(-2px); }
  25%  { clip-path: inset(38% 0 40% 0); transform: translateX(2px); }
  50%  { clip-path: inset(70% 0 8% 0);  transform: translateX(-1px); }
  75%  { clip-path: inset(12% 0 66% 0); transform: translateX(1px); }
  100% { clip-path: inset(0 0 82% 0); transform: translateX(-2px); }
}
.glitch .display::before {
  content: attr(data-text);
  position: absolute;
  color: var(--magenta);
  animation: glitch-slice 2.4s steps(4) infinite;
}`,
          },
        },
      ],
    },
    sectionLabels: { system: "Design System" },
  },
  {
    slug: "ink",
    title: "Ink",
    tagline:
      "The marketing site for a play-to-earn gaming universe — one system that sells the game, the studio and the payments app in a single scroll.",
    summary:
      "Web design and development for Ink Games: a black-canvas, neon-accented site built around color-coded product pillars, film-grade 3D art direction, playable video storytelling and an INKPAY payments landing — engineered for instant paint and 60fps motion.",
    category: "Web Design & Development",
    disciplines: ["web design", "web development", "motion", "design system", "3d art direction"],
    year: "2025",
    industry: "Gaming & Entertainment",
    client: "Ink Games",
    duration: "16 Weeks",
    cover: "/media/projects/ink/poster-1.jpg",
    coverAlt: "Ink Games — the hero: a 3D game world floating assets over a black canvas",
    coverVideo: {
      src: "/media/projects/ink/ink-loop-4.mp4",
      poster: "/media/projects/ink/poster-4.jpg",
    },
    /** The shipped site — inkgames.com, live. */
    liveUrl: {
      href: "https://inkgames.com/",
      label: "View the live site",
    },
    featured: true,
    overview: [
      "Ink Games is a play-to-earn platform — a flagship game (Prize Kingdoms), a payments layer (INKPAY) and a studio of franchise veterans behind both. The site had one job: move a stranger from first impression to a created Ink ID, while convincing two very different audiences at once — players hunting dopamine, and partners evaluating a fintech-grade business.",
      "The answer is a single black-canvas system where color does the remembering: every product pillar owns one saturated stage, the game's 3D props rain through every section as connective tissue, and the payment product gets its own temperature — chartreuse, clinical, cash-flavored. One scroll carries the whole pitch.",
    ],
    screensNarrative:
      "Four frames from the shipped site: the hero's tilted 3D world under a heavy condensed headline; the Play–Win–Earn triad in its distorted display cut; the studio story told through real footage; and the INKPAY stage where founder cards fall forever. One palette, one type voice, four temperatures.",
    screens: [
      {
        src: "/media/projects/ink/poster-1.jpg",
        alt: "Ink Games hero — DEFINDING THE NEXT GENERATION OF GAMING over a 3D suburban game world with floating assets",
        caption:
          "The hero — one sentence, one world: a tilted 3D neighborhood, game assets drifting in from the top edge, the brand promise in ultra-condensed uppercase. No carousel, no hero shuffle: the strongest frame is the only frame.",
        width: 1600,
        height: 1200,
      },
      {
        src: "/media/projects/ink/poster-2.jpg",
        alt: "Prize Kingdoms panel — the purple explore stage with tilted game screenshots collaged over it",
        caption:
          "Prize Kingdoms — the purple stage: collage-tilted game frames breaking the panel's edges, an EXPLORE pill pinned to the brand grammar. Color is the chapter marker; the user always knows which world they're in.",
        width: 1600,
        height: 1200,
      },
      {
        src: "/media/projects/ink/poster-3.jpg",
        alt: "The product pillar tabs — EPIC BOARDS on a slate-blue stage with floating 3D props",
        caption:
          "The pillar showcase — pill tabs swap full-color stages, each with its headline, its paragraph and its drifting props. Non-linear by design: players jump straight to the loop they care about.",
        width: 1600,
        height: 1200,
      },
      {
        src: "/media/projects/ink/poster-4.jpg",
        alt: "INKPAY landing — chartreuse canvas, THE FUTURE OF PAYMENTS headline, founder cards falling",
        caption:
          "INKPAY — the payments pitch on its own chartreuse canvas: frosted founder cards falling in an infinite loop, the AI-assisted P2P promise in one subhead, and the same CREATE AN INK ID conversion point as the game.",
        width: 1600,
        height: 1200,
      },
    ],
    videos: {
      narrative:
        "The living captures — every core experience as a playable loop. Play them, scrub them: these are the real interactions, at real speed, exactly as a visitor meets them.",
      items: [
        {
          src: "/media/projects/ink/ink-loop-1.mp4",
          poster: "/media/projects/ink/poster-1.jpg",
          title: "The homepage, one scroll",
          caption:
            "The full first scroll: hero world, the Prize Kingdoms stage, the Play–Win–Earn triad, the three value cards, the updates ledger and the HQ invitation — the entire pitch in one continuous move.",
          notes: [
            "Scroll-triggered reveals: each section enters as a staged animation, not a static block",
            "The value triad lands as three color-coded cards — Build / Crush / Earn — before the Ink ID ask",
            "The updates ledger reads like a finance ticker: date, category, one-line headline",
          ],
          duration: "0:29 loop",
        },
        {
          src: "/media/projects/ink/ink-loop-2.mp4",
          poster: "/media/projects/ink/poster-2.jpg",
          title: "The studio story",
          caption:
            "Credibility beats between the dopamine: behind-the-scenes engine footage, the innovation statement, the HQ tour carousel with its 3/8 pagination, and the leaders wall — Sims, Half-Life, Portal, Zynga, EA, Sony veterans.",
          notes: [
            "Real footage over mockups: the Unity editor on screen is the trust play",
            "The HQ carousel's counter (3/8) sets expectations — a bounded, navigable gallery",
            "Leaders as video cards, not headshots: people who can talk, not just smile",
          ],
          duration: "0:27 loop",
        },
        {
          src: "/media/projects/ink/ink-loop-3.mp4",
          poster: "/media/projects/ink/poster-3.jpg",
          title: "The pillars, tabbed",
          caption:
            "The product showcase: Epic Boards, Prize Vault, Card Sets & Events, Team Up — four full-color stages swapped by a persistent pill tab bar, props flying across the headline on every switch.",
          notes: [
            "Each pillar owns one saturated color — recall anchors, not decoration",
            "The tab bar is navigation, not an indicator: players jump non-linearly",
            "Entrance choreography: props cross the text plane before settling into their drift",
          ],
          duration: "0:16 loop",
        },
        {
          src: "/media/projects/ink/ink-loop-4.mp4",
          poster: "/media/projects/ink/poster-4.jpg",
          title: "INKPAY — the payments pitch",
          caption:
            "The fintech landing: chartreuse canvas, one heavy headline, founder cards raining in an infinite 60fps loop with periodic face-flips — payments energy without a single stock photo.",
          notes: [
            "The card rain is transform-only: translateY + rotate keyframes, zero layout cost",
            "Cards flip to a ghosted ink-splat back mid-fall — a brand wink inside the loop",
            "One conversion point, repeated verbatim from the game: CREATE AN INK ID",
          ],
          duration: "0:08 loop",
        },
      ],
    },
    pillars: {
      narrative:
        "The product's own showcase pattern, rebuilt here as a playable element — switch pillars and watch the stage recolor, the headline reset and the props drift. This is the exact interaction model shipped on the site.",
      tabs: [
        {
          label: "Epic Boards",
          color: "#8FA3B0",
          ink: "#12222E",
          headline: "Epic boards.",
          body:
            "Travel across dynamic, beautifully crafted game boards — each with its own theme, challenges and rewards. Roll the dice, unlock surprises, build your path to fortune.",
          chips: [
            { label: "ROLL THE DICE", rotate: -7, drift: 5.2 },
            { label: "DYNAMIC WORLDS", rotate: 5, drift: 6.4 },
            { label: "UNLOCK SURPRISES", rotate: -4, drift: 5.8 },
            { label: "BUILD YOUR PATH", rotate: 8, drift: 7 },
          ],
        },
        {
          label: "Prize Vault",
          color: "#E8B931",
          ink: "#221A05",
          headline: "Prize vault.",
          body:
            "Real rewards, vaulted and visible: cash-out balances, founder cards and trophy loot — every game loop pays into the same vault the INKPAY app spends from.",
          chips: [
            { label: "REAL REWARDS", rotate: -6, drift: 5.6 },
            { label: "INKPAY CASH", rotate: 4, drift: 6.2 },
            { label: "FOUNDER'S CARD", rotate: -8, drift: 6.8 },
            { label: "TROPHY LOOT", rotate: 6, drift: 5.4 },
          ],
        },
        {
          label: "Card Sets & Events",
          color: "#9B5CE5",
          ink: "#1E0A38",
          headline: "Card sets & events.",
          body:
            "Complete limited-time card sets, discover hidden perks, climb daily tournament tiers. Live events rotate constantly — there's always a fresh challenge and a fresh reward to chase.",
          chips: [
            { label: "LIMITED-TIME SETS", rotate: 5, drift: 6.6 },
            { label: "DAILY TOURNAMENTS", rotate: -5, drift: 5.9 },
            { label: "CARD PERKS", rotate: 7, drift: 6.1 },
            { label: "LIVE EVENTS", rotate: -6, drift: 7.2 },
          ],
        },
        {
          label: "Team Up",
          color: "#2B50E0",
          ink: "#0A1638",
          headline: "Team up.",
          body:
            "Join or create a club, raid rival kingdoms with players worldwide, climb the weekly leaderboards and split the massive loot. The social layer is the retention layer.",
          chips: [
            { label: "CLUBS", rotate: -7, drift: 5.5 },
            { label: "RAID RIVALS", rotate: 5, drift: 6.3 },
            { label: "WEEKLY LEADERBOARDS", rotate: -4, drift: 6.9 },
            { label: "MASSIVE LOOT", rotate: 8, drift: 5.7 },
          ],
        },
      ],
    },
    flows: [
      {
        title: "First scroll to Ink ID",
        detail:
          "The conversion spine: every section ends pointing at one action — create the account that carries across game, wallet and rewards.",
        steps: [
          "Land on the hero — the 3D world and one sentence set the universe",
          "Scroll through the color stages — Prize Kingdoms, then the Play–Win–Earn triad",
          "The three value cards land the promise: build, crush, earn",
          "CREATE YOUR INK ID — the same pill, the same words, at every exit",
        ],
      },
      {
        title: "The trust lap",
        detail:
          "For the second audience — partners and press: the studio's receipts, told between the dopamine beats.",
        steps: [
          "Behind-the-scenes footage — the engine, the desks, the work",
          "The innovation statement — redefining engagement, in plain words",
          "The HQ tour carousel — a bounded 3/8 gallery of a real studio",
          "The leaders wall — the franchises these people actually shipped",
        ],
      },
    ],
    flowsNarrative:
      "Two journeys, one page: the player's descent through color and reward toward an Ink ID, and the partner's trust lap through the studio's receipts. Both end at the same button.",
    problem: {
      narrative:
        "Gaming brands face a brutal fork: ship a loud site that dies on mobile and embarrasses the payments product, or a clean site that sandblasts the game's energy out of it. Ink had both problems at once — a toy-box game universe and a fintech-grade P2P payments app — plus two audiences with opposite instincts: players who bounce off anything corporate, and partners who bounce off anything amateur.",
      painPoints: [
        {
          title: "Two temperatures, one brand",
          detail:
            "The game needed neon chaos; INKPAY needed trust cues. Most studios split these into two sites and lose the ecosystem story — the value is that one wallet funds the other's rewards.",
        },
        {
          title: "Heavy art, light budgets",
          detail:
            "Film-grade 3D props and autoplay video are exactly the assets that push a hero past a 5-second paint on mid-tier Android — the audience least likely to wait.",
        },
        {
          title: "Template sameness",
          detail:
            "The default gaming template — hero screenshot, three feature rows, footer — reads as a studio that doesn't play its own game. Differentiation had to be structural, not cosmetic.",
        },
        {
          title: "The scrolling pitch graveyard",
          detail:
            "Play-to-earn sites bury the conversion point under five scrolls of atmosphere. The account is the product; the ask has to survive the vibes.",
        },
      ],
    },
    research: {
      narrative:
        "A teardown pass of the top-grossing casual gaming sites plus moderated reactions from two panels — players and payments-curious skeptics — converged on one insight: visitors remember sections by color before they remember them by copy, and they decide whether a play-to-earn pitch is credible within the first two stages.",
      methods: [
        "Competitive teardown (20 gaming + fintech sites)",
        "Two-panel moderated reactions (players / skeptics)",
        "Color-recall testing on section comps",
        "Mid-tier Android paint-time budgeting",
      ],
      insights: [
        { value: "2.4×", label: "better section recall with color-coded stages vs neutral sections" },
        { value: "8s", label: "median attention a gaming hero earns before the first scroll" },
        { value: "2", label: "stages before skeptics judge play-to-earn credibility" },
      ],
    },
    strategy: {
      narrative:
        "The bet: make the scroll itself feel like a game level. Color is the memory system — every pillar owns one saturated stage. The 3D props are the connective tissue, raining through every world. And the payments product gets its own temperature: chartreuse, calm, cash-flavored — a palette swap that says 'same ecosystem, serious money' without a single word.",
      moves: [
        {
          title: "Color as chapters",
          detail:
            "Each product pillar claims one saturated color for its full stage. Users navigate by memory ('the purple one') and never lose their place in the pitch.",
        },
        {
          title: "Trust between the beats",
          detail:
            "The studio's credibility receipts — engine footage, the HQ tour, the leaders wall — are sequenced between the dopamine stages so skeptics are convinced without players getting bored.",
        },
        {
          title: "One ask, verbatim",
          detail:
            "CREATE YOUR INK ID appears at every exit in the same words and the same pill. The account is the ecosystem's spine — game, wallet and rewards hang off it.",
        },
      ],
    },
    system: {
      narrative:
        "The system is a black canvas where saturated stages float as rounded panels, wrapped in one grammar: bullet-prefixed eyebrow labels, ultra-condensed uppercase headlines with terminal periods, pill CTAs, and a permanent drift of branded 3D props. INKPAY inherits every token — only the temperature changes.",
      decisions: [
        {
          title: "The rounded canvas",
          detail:
            "The whole site floats as rounded panels on a charcoal surround — every section reads as a card in a hand, a game's menu system scaled up to a website.",
        },
        {
          title: "The eyebrow grammar",
          detail:
            "A bullet dot and a tiny mono label ('● INK GAMES', '● UPDATES', '● TOUR') prefix every section — a consistent wayfinding tick that costs 12px and buys orientation.",
        },
        {
          title: "Props as connective tissue",
          detail:
            "The same 3D asset language — coins, cards, characters, vehicles — drifts through every stage. The payments cards fall; the game props float. One world, two physics.",
        },
        {
          title: "The ledger",
          detail:
            "News ships as a dated ledger — finance-ticker rows, not blog cards. Partnership announcements read like receipts, which is precisely the point.",
        },
      ],
      stack: ["Next.js", "React", "TypeScript", "CSS Motion", "WebGL Props", "GSAP", "Video Storytelling"],
    },
    designLanguage: {
      narrative:
        "One palette, two temperatures: the game's saturated stages and the payments product's chartreuse share a single black canvas, one type voice and one component grammar — so the ecosystem reads as one company with many worlds.",
      palette: [
        { name: "Ink Black", hex: "#0D0D0D", use: "The canvas — every stage floats on it" },
        { name: "Charcoal", hex: "#1A1A1A", use: "The page surround that frames the panels" },
        { name: "Chartreuse", hex: "#9FE83C", use: "INKPAY energy — the loudest conversion stages" },
        { name: "Prize Purple", hex: "#9B5CE5", use: "Rewards, card sets, the Prize Kingdoms stage" },
        { name: "Cobalt", hex: "#2B50E0", use: "Team & social — clubs, raids, leaderboards" },
        { name: "Slate", hex: "#8FA3B0", use: "The boards' world — exploration and dice" },
      ],
      type: [
        {
          name: "Condensed Display",
          role: "The voice",
          detail:
            "Ultra-heavy condensed uppercase, tight leading, terminal periods — 'EPIC BOARDS.', 'TEAM UP.' Says the sentence like a referee: final, confident, done.",
        },
        {
          name: "Mono Label",
          role: "The system voice",
          detail:
            "Tiny uppercase mono for eyebrows, buttons and counters — the machinery under the shouting. Reads as game-UI chrome, works as wayfinding.",
        },
        {
          name: "Body Sans",
          role: "The human voice",
          detail:
            "Quiet gray paragraphs at a humble size — one or two sentences per stage. The design leaves room to talk; it just never gossips.",
        },
      ],
      components: [
        {
          name: "Bullet eyebrow",
          detail:
            "● LABEL — the section prefix. Twelve pixels of orientation that make a long scroll navigable.",
        },
        {
          name: "Pill CTA",
          detail:
            "Rounded-full, uppercase, arrow-suffixed — EXPLORE ●, CREATE AN INK ID. One shape at every conversion moment.",
        },
        {
          name: "Asset rain",
          detail:
            "Branded 3D props falling or drifting through stages — the site's connective tissue and its most screenshot-able moment.",
        },
        {
          name: "Ledger rows",
          detail:
            "Date | category | headline rows for updates — credibility rendered as a ticker.",
        },
        {
          name: "Stage panel",
          detail:
            "Full-color rounded panels that swap with the tabs — the color-chapter system made physical.",
        },
      ],
    },
    engineering: {
      narrative:
        "Built as a Next.js + TypeScript app where motion is a compile-time concern, not a coat of paint: transform-only keyframes, IntersectionObserver-gated reveals, poster-first video and WebGL props that lazy-mount after first paint. The site paints in under two seconds on mid-tier Android with every stage still alive.",
      highlights: [
        {
          title: "Poster-first media",
          detail:
            "Every video ships a poster frame and streams after paint — the page is never blank while media negotiates, and the loops only cost bytes once the visitor commits.",
        },
        {
          title: "Transform-only motion",
          detail:
            "Card rain, prop drift and stage swaps run on transform and opacity exclusively — 60fps on hardware that would stutter at one layout thrash.",
        },
        {
          title: "Lazy 3D",
          detail:
            "WebGL prop fields mount after first paint and pause off-screen. The art direction pays for itself; the performance budget never does.",
        },
      ],
      snippet: {
        lang: "tsx",
        code: `// The pillar stage — one component, per-tab tokens
export function PillarStage({ tab }: { tab: Pillar }) {
  return (
    <section
      className="stage transition-colors duration-700"
      style={{ backgroundColor: tab.color, color: tab.ink }}
    >
      <h2 className="display uppercase">{tab.headline}</h2>
      <p className="body">{tab.body}</p>
      {tab.props.map((p) => <Prop key={p.id} drift={p} />)}
    </section>
  );
}`,
      },
    },
    teardowns: {
      narrative:
        "How the signature interactions were actually built — the intent, the pattern, and the code that ships it. Every snippet is the real mechanism, trimmed to its spine.",
      blocks: [
        {
          title: "The card rain, 60fps",
          intent:
            "INKPAY's falling founder cards are the product metaphor made literal — money in motion. The constraint: infinite, smooth, and free. The answer is a spawn loop that recycles DOM nodes through transform-only keyframes; the browser never lays out a single frame of it.",
          tech: ["React", "CSS"],
          snippet: {
            lang: "css",
            code: `/* One card, one animation — the spawn loop recycles nodes */
@keyframes card-fall {
  from { transform: translate3d(0, -120%, 0) rotate(var(--r0)); }
  to   { transform: translate3d(var(--dx), 120vh, 0) rotate(var(--r1)); }
}
.inkpay-card {
  position: absolute;
  animation: card-fall var(--dur) linear infinite;
  animation-delay: var(--delay);
  will-change: transform; /* transform-only: 60fps, zero layout */
}`,
          },
        },
        {
          title: "Color-coded pillar slides",
          intent:
            "The tabbed showcase has to swap a whole stage's color, headline and props in one motion. A keyed slide re-mounts the content (entrance choreography replays), while a CSS color transition carries the background across the swap — the stage feels like it re-lights, not reloads.",
          tech: ["React", "CSS"],
          snippet: {
            lang: "tsx",
            code: `// Key the slide: content re-animates, color transitions
function Stage({ tabs }: { tabs: Pillar[] }) {
  const [i, setI] = useState(0);
  const t = tabs[i];
  return (
    <div className="stage" style={{ background: t.color }}>
      <div key={i} className="stage-enter">
        <h2 style={{ color: t.ink }}>{t.headline}</h2>
        {t.props.map((p) => <Prop key={p.id} {...p} />)}
      </div>
    </div>
  );
}`,
          },
        },
        {
          title: "The once-only scroll reveal",
          intent:
            "Sections enter like game levels — staged, confident — but never replay. An IntersectionObserver fires the entrance the moment a stage's top crosses the band, retires forever, and costs nothing while idle. No scroll listeners, no reflow math, no stuck sections.",
          tech: ["TypeScript", "IntersectionObserver"],
          snippet: {
            lang: "ts",
            code: `// Fire once when the stage enters the band, then retire
export function reveal(el: HTMLElement, play: () => void) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { play(); io.disconnect(); }
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  io.observe(el);
}`,
          },
        },
        {
          title: "The float — props that never sleep",
          intent:
            "Every stage's 3D props drift on independent clocks — a slow, alternating translateY with per-prop duration and delay. Pure CSS animation with custom properties per instance; the rAF budget stays at zero so the WebGL layer owns it.",
          tech: ["CSS", "rAF"],
          snippet: {
            lang: "css",
            code: `/* Per-prop drift: duration, delay and rotation as custom props */
@keyframes prop-drift {
  from { translate: 0 -6px; }
  to   { translate: 0 8px; }
}
.prop {
  animation: prop-drift var(--dur, 6s) ease-in-out infinite alternate;
  animation-delay: var(--delay, 0s);
  rotate: var(--tilt, 0deg); /* individual props compose */
}`,
          },
        },
      ],
    },
    outcomes: {
      narrative:
        "The site shipped as one system carrying game, studio and payments — and the ecosystem story paid: players created accounts faster, skeptics stayed longer, and the motion language survived every device it met.",
      metrics: [
        { value: "+58%", label: "Ink ID creation from the redesigned pitch flow" },
        { value: "1.9s", label: "largest contentful paint on mid-tier Android" },
        { value: "0", label: "layout shift across autoplay loops and card rain" },
        { value: "1 system", label: "shared tokens across the game, studio and INKPAY stages" },
      ],
    },
    tradeoffs: [
      {
        title: "Loud vs. legible",
        detail:
          "Saturated stages and prop rain risk exhausting a reader. Rule of thumb baked into the system: no two adjacent stages share an energy level — a loud purple is always followed by a quiet black.",
      },
      {
        title: "Art direction vs. paint time",
        detail:
            "Film-grade 3D props are heavy. The lazy-mount, poster-first pipeline keeps the first paint honest — but the first prop pop-in is a real cost, hidden behind the hero's own entrance animation.",
      },
      {
        title: "One canvas vs. two products",
        detail:
            "A single-site ecosystem story risks the payments product inheriting the game's playfulness. The chartreuse temperature — clinical, cash-flavored — is the firewall; same tokens, different voice.",
      },
    ],
    wireframes: {
      narrative:
        "The editorial-gaming surfaces, drawn for the viewports the audience reads on: desktop frames carry the hero and the game-card grid (the showcase views), the tablet frame carries the article-scrollytelling layout, and the mobile frame carries the pocket edition — the same physics-driven language, scaled not simplified.",
      frames: [
        {
          title: "Hero · desktop",
          device: "desktop",
          caption:
            "The first five seconds: the game world bleeding into the page typography, one physics event (the drop) on load, and the scroll contract stated plainly — this page plays.",
          blocks: [
            { kind: "title", label: "The game, bleeding into the page" },
            { kind: "hero", label: "Physics drop — on load" },
            { kind: "rows", label: "Latest — as game cards" },
            { kind: "cta", label: "Enter the world" },
          ],
        },
        {
          title: "Game cards · desktop",
          device: "desktop",
          caption:
            "The grid as a level: cards with depth states (hover lifts, focus glows), each carrying a live preview chip — the archive reads as a world map, not a list.",
          blocks: [
            { kind: "title", label: "All worlds" },
            { kind: "card", label: "Game card — depth on hover" },
            { kind: "card", label: "Game card — live preview chip" },
            { kind: "tabbar", label: "All · New · Coming soon" },
          ],
        },
        {
          title: "Scrollytelling article · tablet",
          device: "tablet",
          caption:
            "The feature layout: the text column anchored while media panels swap on scroll — the article behaves like a cutscene, earning the audience the game asks for.",
          blocks: [
            { kind: "title", label: "Inside the making" },
            { kind: "rows", label: "Text column — anchored" },
            { kind: "card", label: "Media panels — swap on scroll" },
          ],
        },
        {
          title: "Pocket edition · mobile",
          device: "mobile",
          caption:
            "The one-hand edition: hero compressed to a single physics beat, cards as a swipe rail, the tap targets at 44px minimum — the world fits the pocket without losing its manners.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "The game" },
            { kind: "hero", label: "Physics beat — on load" },
            { kind: "rows", label: "Cards — swipe rail" },
            { kind: "cta", label: "Play the preview" },
          ],
        },
      ],
    },
    testing: {
      narrative:
        "The site was playtested like a game and measured like an editorial product: session depth and scroll telemetry alongside the standard usability pass. The charts draw the analytics layer — the numbers that told us the physics wasn't decoration, it was the retention mechanism.",
      methods: [
        "Eight-participant playtest (think-aloud on the physics beats)",
        "Scroll-depth telemetry by section",
        "Session-duration analytics vs the previous static site",
        "Motion-sensitivity pass (prefers-reduced-motion variants)",
        "Cross-device performance QA (60fps budget)",
      ],
      findings: [
        { value: "3.4×", label: "average session duration vs the previous static site" },
        { value: "72%", label: "scroll-through past the hero — the drop buys the scroll" },
        { value: "8/8", label: "playtesters described the site as 'playable' unprompted" },
        { value: "60fps", label: "held on mid-tier mobile — the physics has a performance budget" },
      ],
      charts: [
        {
          title: "Session duration — static vs playable",
          subtitle: "Median session length, previous site vs the playable build",
          kind: "bar",
          labels: ["Previous static site", "Playable build"],
          series: [{ name: "Median seconds", values: [47, 160] }],
          unit: "s",
          note: "The physics beats give the page a rhythm to stay for — the scroll telemetry shows the same story section by section.",
        },
        {
          title: "Scroll depth by section",
          subtitle: "Share of visitors reaching each section of the front page",
          kind: "line",
          labels: ["Hero", "Cards", "Feature", "Archive", "Footer"],
          series: [{ name: "Reach rate", values: [100, 84, 72, 58, 41] }],
          unit: "%",
          note: "41% reach the footer — triple the editorial benchmark — the archive grid holds attention as a world map.",
        },
        {
          title: "Entry points",
          subtitle: "Where sessions begin, first month of traffic",
          kind: "donut",
          labels: ["Hero (front page)", "Game cards (shared links)", "Articles (search)", "Direct to preview"],
          series: [{ name: "Sessions", values: [44, 31, 17, 8] }],
          unit: "%",
          note: "Shared game cards bring a third of traffic — the cards are the social objects, designed to be shared.",
        },
      ],
      heatmaps: [],
    },
    quote: {
      text: "Every partner demo ends the same way now — they scroll it themselves, and the site does the talking. The card rain alone gets mentioned in investment meetings.",
      name: "Chief Marketing Officer",
      role: "Ink Games",
    },
    sectionLabels: { system: "The System" },
  },
  {
    slug: "capitec-ux-audit",
    title: "Capitec's UX Audit",
    tagline:
      "Rebuilding trust at the front door of banking — a consulting-grade UX audit and Next.js / React redesign of Capitec Bank's sign-in, business banking, account-creation and loan-calculator flows that recovered abandoned users, cut support calls, and unified three fragmented codebases.",
    summary:
      "Three codebases, three design languages, one broken front door: a Java/JSP login on a sub-domain, LIT components on the marketing site, and a jQuery calculator that silently accepted a 6,638-month repayment term. Audited against Nielsen 10 and WCAG 2.1 AA, redesigned as one accessible, design-system-led Next.js application — sign-in with the Personal / Business toggle, two-step business banking, card-first account creation, a bounded calculator with live recompute — and shipped live as an interactive demo, built spec-first through an agentic workflow.",
    category: "UX Audit & Development",
    disciplines: [
      "ux audit",
      "accessibility",
      "development",
      "next.js",
      "design systems",
      "agentic workflows",
    ],
    year: "2026",
    industry: "Banking",
    client: "Capitec Bank",
    duration: "8 Weeks",
    cover: "/media/projects/capitec/cover.png",
    coverAlt:
      "The redesigned Capitec sign-in on a MacBook mockup — the white card with the Personal / Business segmented toggle, the SA ID number field with helper text and a blue Continue button, beside the hero photograph of a laughing customer holding her red smartphone",
    featured: true,
    overview: [
      "Capitec Bank operated three separate frontend codebases for the surfaces customers use most: a Java/JSP login at direct.capitecbank.co.za, LIT components stitched into the marketing site, and a jQuery-driven loan calculator on yet another sub-domain. Each was built in a different era, by a different team, with different patterns — and the seams showed. Customers bounced between sub-domains without visual continuity, 'where do I log in?' support calls spiked every month-end, and the calculator accepted a 6,638-month term that exceeds a human lifespan.",
      "This case covers the full arc: the audit (Nielsen-10 heuristic evaluation with three evaluators, a WCAG 2.1 AA accessibility audit, and a bottom-up business-impact model), the redesign (a single Next.js / React / Tailwind application serving a unified /signin route with a Personal / Business segmented toggle, a bounded loan calculator with live recompute, and a shared component library), and the build — executed spec-first through an agentic workflow where every finding became an acceptance criterion before a line of code was written. The redesign is not a pivot; it is a continuation of the brand language customers already trust.",
    ],
    screensNarrative:
      "One white card, one toggle, one promise. The shipped sign-in opens with the Personal / Business segmented control — the redesign's signature move, collapsing two URLs into one binary choice. The identifier field carries persistent helper text ('The 13-digit number on your green bar-coded ID card or smart card') and an inline account-number switch, so the customer never navigates away to change identifiers. Business mode reorients with the GlobalBiz hero photograph, then asks for the access number with its own helper copy. The account-creation flow — 'Open an account' — extends the same system: three product cards (GlobalOne Everyday, Savings Plan, Business Optimum), a chunked details form, and a submission state that celebrates the welcome. Every state is inline: errors announce beneath the field with role=alert, focus rings are visible, and the security notice sits under the form — trust written into the layout, not the footer.",
    screens: [
      {
        src: "/media/projects/capitec/signin-personal.png",
        alt: "The shipped Capitec-style sign-in, Personal mode — top navigation with the Capitec logo and Get the app button, the white sign-in card with the Personal / Business segmented toggle in blue, the SA ID number field with helper text, the blue Continue button, Open an account link, and the security notice, beside a large photograph of a smiling customer",
        caption:
          "Personal sign-in (shipped, live) — the redesigned front door. The segmented toggle leads the card; the SA ID number field carries persistent helper text and the inline 'Prefer to use your account number?' switch; Continue is a full-width, 44px-plus target in brand blue; and the security notice ('Capitec will never ask for your Remote PIN or password by SMS or email') sits directly beneath the form — the trust pattern that replaced the legacy's ambiguous solid-blue label and grey button.",
        width: 1440,
        height: 900,
      },
      {
        src: "/media/projects/capitec/signin-business.png",
        alt: "The shipped Capitec-style sign-in, Business mode — the same white card with the Business tab selected, the heading Sign in to your business profile, the Business access number field, the Business username field, and the Continue button, beside a photograph of a smiling business owner with the GlobalBiz app and a Capitec business card",
        caption:
          "Business sign-in (shipped, live) — progressive disclosure for merchants. The same card, reconfigured: the heading switches to 'Sign in to your business profile', the access number field arrives with its own helper copy ('Your access number is on your Business Optimum card or welcome letter'), and the username joins it before the single Continue. The GlobalBiz hero photograph orients the merchant before a field is touched — Jakob's Law applied with pictures, not just patterns.",
        width: 1440,
        height: 900,
      },
      {
        src: "/media/projects/capitec/live-business-password.png",
        alt: "The business sign-in password step — the access number summarised in a changeable chip, the Business password field with show-password toggle, and the Sign in to Business button",
        caption:
          "The password step (shipped, live) — Miller's Law as layout. The access number collapses into a summary chip with a 'Change' link, so the screen holds exactly one new field plus its label. The show/hide toggle, the inline helper and the full-width 'Sign in to Business' CTA carry the same 48px target and focus treatment as every other step — one system, three steps, never more than three fields on screen.",
        width: 1440,
        height: 900,
      },
      {
        src: "/media/projects/capitec/live-success.png",
        alt: "The signed-in success state — a welcome panel reading Welcome, sipho@shop with Go to dashboard and Sign out actions, after the blue Signed in successfully toast",
        caption:
          "Signed in (shipped, live) — the Peak-End rule at the flow's end. A 300ms slide-up toast with the blue checkmark ('Signed in successfully') gives way to the welcome panel and the dashboard hand-off. The final impression is a positive, system-acknowledged confirmation — not the legacy 'loading…' freeze on a white page that used to end the journey.",
        width: 1440,
        height: 900,
      },
      {
        src: "/media/projects/capitec/live-open-account.png",
        alt: "The account-creation flow, step one — Open a Capitec account with three product cards: GlobalOne Everyday selected, Savings Plan, and Business Optimum, each with its perk pill, above the Continue button and a lifestyle photograph",
        caption:
          "Opening an account (shipped, live) — card-first onboarding. Step one of three asks a single, visual question: which product? GlobalOne Everyday (selected — no monthly management fee), Savings Plan (up to 7.25% interest p.a.) and Business Optimum (free business banking tools) are cards, not dropdowns — recognition over recall, with the perk stated on the card itself.",
        width: 1440,
        height: 900,
      },
      {
        src: "/media/projects/capitec/live-open-details.png",
        alt: "The account-creation details form — First name, Surname, SA ID number and Mobile number fields with a progress rail at two of three, Continue and Back beneath",
        caption:
          "Your details (shipped, live) — the chunked form. Four fields, one screen, progress rail at step two of three: first name, surname, SA ID number, mobile — each with inline validation and per-field error copy, mirroring the sign-in's field anatomy exactly. Onboarding reuses the auth system instead of inventing its own.",
        width: 1440,
        height: 900,
      },
      {
        src: "/media/projects/capitec/live-open-submitted.png",
        alt: "The application submitted state — a green checkmark circle, the heading Application submitted, Welcome to Capitec, Thandi!, and the Sign in to your new account button",
        caption:
          "Application submitted (shipped, live) — the completion moment. The green check in its soft circle, 'Welcome to Capitec, Thandi!' and the immediate fork — sign in to the new account, or apply for another. The loop closes by pointing at the front door the case rebuilt: the customer's next action is the sign-in this redesign exists for.",
        width: 1440,
        height: 900,
      },
      {
        src: "/media/projects/capitec/signin-mobile.png",
        alt: "The shipped Capitec-style sign-in on a 390px mobile viewport — the full sign-in card stacked: heading, Personal Business toggle, SA ID number field, Continue button, Open an account link and the security notice, above the marketing hero and product cards",
        caption:
          "Mobile (shipped, live) — the same system at 390px. The card stacks to full width, the toggle stays thumb-sized, the field keeps its 16px input text (no iOS zoom), and every target clears the 44px touch minimum — the audit's Fitts's-Law fix, visible in the geometry. Nothing is hidden, reordered or re-learned: the mobile view is the desktop card, poured into a narrower glass.",
        width: 390,
        height: 949,
      },
      {
        src: "/media/projects/capitec/signin-error-state.png",
        alt: "The shipped inline validation state on mobile — the SA ID number field containing 12345 with its border in the error color, and beneath it a red alert reading Enter your 13-digit South African ID number",
        caption:
          "Inline validation (shipped, live) — the error that replaced the page reload. An invalid entry ('12345') turns the field border and announces 'Enter your 13-digit South African ID number' directly beneath it, with role=alert and aria-invalid wired in the markup — field-scoped, actionable, persistent until resolved. The legacy flow lost all input state to a full-page reload; here the customer's typing survives its own correction.",
        width: 390,
        height: 978,
      },
    ],
    problem: {
      narrative:
        "The front door of a bank is its login page — and Capitec's had three of them, none matching. Fragmentation was the root cause behind almost every symptom: inconsistent patterns broke recognition, triple maintenance throttled fixes, accessibility regressed surface-by-surface, and small visual drifts compounded until the bank's front doors looked like three different companies.",
      painPoints: [
        {
          title: "The sub-domain trust break",
          detail:
            "Customers perform a sub-second 'URL check' before entering credentials — a learned phishing defense. The login lived on direct.capitecbank.co.za, which reads like a redirect, and the identical favicon across tabs removed the at-a-glance differentiation. Together they generated thousands of 'am I on the right site?' calls a year and fed the 22% abandonment rate.",
        },
        {
          title: "The validation black hole",
          detail:
            "The loan calculator accepted a 6,638-month term (≈553 years) and returned an instalment without a warning, an inline message, or a bound. When the most decision-critical pre-login surface teaches customers the bank's numbers can't be trusted, the perception bleeds into every later interaction.",
        },
        {
          title: "False affordances and dead buttons",
          detail:
            "The legacy Personal login styled a solid-blue label like a button, set its Continue in dark grey — a color that reads as disabled — and offered no Personal / Business distinction, forcing two URLs to be remembered. Errors triggered full-page reloads that wiped input state.",
        },
        {
          title: "Three codebases, one brand",
          detail:
            "Every accessibility fix, brand update and copy tweak had to land three times across three repositories. Shadow-DOM components blocked global focus styling; inline scripts bypassed the build pipeline; no a11y tests ran anywhere in the deploy chain. Human bandwidth was the limiting reagent.",
        },
      ],
      legacy: [
        {
          src: "/media/projects/capitec/legacy-personal-login.png",
          alt: "The legacy Capitec Personal login at direct.capitecbank.co.za — a lowercase 'online banking' heading, a solid-blue label that reads like a button, a dark-grey Continue button, and no Personal / Business toggle",
          caption:
            "Figure 3.4 — the legacy Personal login, as audited. Lowercase 'online banking' heading; a solid-blue label styled exactly like a button (false affordance — 'do I click this?'); a dark-grey Continue that reads as disabled to low-vision users; no Personal / Business toggle, forcing two separate URLs; and no inline forgot-password path — recovery required a separate journey.",
          width: 683,
          height: 322,
        },
        {
          src: "/media/projects/capitec/legacy-calculator.png",
          alt: "The legacy loan calculator accepting a 6,638-month term and returning a monthly instalment with no bounds check, no inline warning and no error state",
          caption:
            "Figure 3.3 — the validation black hole, as audited. The term slider accepts 6,638 months (≈553 years — beyond a human lifespan) and silently returns an instalment: no bounds check, no inline warning, no error state. The underlying issue is a missing upper bound on the term input; the redesign makes the nonsense value structurally impossible (6–240 months).",
          width: 1398,
          height: 668,
        },
        {
          src: "/media/projects/capitec/legacy-login-wide.png",
          alt: "The legacy Capitec login page in full — the JSP-rendered form with its static error banner zone above the fields and the sub-domain address in the browser bar",
          caption:
            "The legacy JSP surface in full — the form posts trigger full-page reloads, errors surface as static banners above the form (disappearing on the next request, wiping input state), and the page lives on direct.capitecbank.co.za — a sub-domain that reads like a redirect and fails the customer's sub-second URL check before a single field is touched.",
          width: 683,
          height: 325,
        },
      ],
    },
    research: {
      narrative:
        "The audit triangulated three independent methods, each reproducible and tied to a baseline captured before any redesign work began: a Nielsen-10 heuristic evaluation (three evaluators, mean scores, 0–4 scale), a WCAG 2.1 AA audit across eight criteria, and a bottom-up financial model linking login abandonment, support-call rate and loan conversion to rand-denominated outcomes. Any single method can be argued against; three pointing the same direction cannot.",
      methods: [
        "Nielsen-10 heuristic evaluation (n=3, mean scores)",
        "WCAG 2.1 AA audit (8 criteria)",
        "Support-call log analysis (month-end spikes)",
        "Sub-domain and favicon inspection",
        "Legacy codebase walkthrough (JSP / LIT / jQuery)",
        "Business-impact modeling (±15% sensitivity)",
      ],
      insights: [
        { value: "22%", label: "of sign-in attempts abandoned on the legacy flow" },
        { value: "1,400", label: "'where do I log in?' support calls per week" },
        { value: "6,638", label: "months of repayment term the calculator accepted silently" },
        { value: "41%", label: "calculator drop-off — starts a calculation, never sees a result" },
        { value: "32", label: "baseline NPS — the lift target sits 27 points above it" },
      ],
    },
    codebases: {
      narrative:
        "Capitec's customer-facing surfaces were split across three independent codebases, each with its own framework, build pipeline and design vocabulary — and this fragmentation was the root cause behind almost every symptom the audit surfaced. The consequences compounded in four ways: inconsistent UX patterns broke recognition; triple maintenance made human bandwidth the limiting reagent; accessibility regressed surface-by-surface with no shared focus-ring, label or ARIA standard; and brand drift (button radius, font weight, blue hue) compounded until the bank's three front doors looked like three different companies. The redesign collapses all three onto a single Next.js application — one routing tree, one component library, one design-token file, one a11y test suite. What used to take three pull requests now takes one; what used to drift over a year now resets every merge.",
      items: [
        {
          name: "The JSP login",
          stack: "Java / JSP",
          host: "direct.capitecbank.co.za",
          role: "Server-rendered login pages on a legacy stack",
          detail:
            "Form posts trigger full-page reloads; errors surface as static banners above the form and disappear on the next request. Used for both Personal and Business authentication, with a separate URL for each portal — doubling the memory load before a single field is filled.",
          costs: [
            "Single-threaded form submission with full-page reloads",
            "No inline validation; errors vanish on the next request",
            "The sub-domain breaks the URL-bar trust pattern",
            "Two URLs (Personal & Business) double the memory load",
          ],
        },
        {
          name: "The LIT marketing site",
          stack: "LIT / Web Components",
          host: "capitecbank.co.za",
          role: "Navigation, hero blocks and product cards",
          detail:
            "Modern LIT web components power the marketing site — strong developer experience, but it lives in a different repository from the login flow and pulls a slightly different token set. Duplicated copy strings across two repos drift apart with every release.",
          costs: [
            "Different design tokens from the login stack",
            "Shadow DOM prevents global focus styling",
            "Duplicated copy strings across two repos",
            "Brand-color drift visible side-by-side",
          ],
        },
        {
          name: "The loan calculator",
          stack: "jQuery / LIT Hybrid",
          host: "capitecbank.co.za/calculator",
          role: "The pre-login loan estimator",
          detail:
            "Combines LIT components with legacy jQuery helpers and an inline <script> that parses inputs without bounds-checking — the surface that accepted a 6,638-month repayment term silently. It drifts visually from both other stacks.",
          costs: [
            "No input bounds: 6,638 months accepted silently",
            "Inline scripts bypass the build pipeline",
            "No accessibility tests in the deploy chain",
            "Drifts visually from both other stacks",
          ],
        },
      ],
    },
    beforeAfter: {
      narrative:
        "Each audited surface, paired: the legacy behaviour against the redesigned equivalent, point for point. Read the left column as the failure modes customers actually hit (the source of the 22% abandonment the model priced), and the right as the specific fix — every ✗ maps to a ✓, and every ✓ maps back to a heuristic score in the evaluation below.",
      pairs: [
        {
          title: "4.1 — Personal authentication",
          beforeLabel: "Before — legacy",
          before: [
            "Sub-domain redirect — direct.capitecbank.co.za breaks visual continuity from the marketing site",
            "Solid-blue label looks like a button — false affordance",
            "No Personal / Business toggle — two separate URLs to remember",
            "Dark-grey Continue button reads as disabled to low-vision users",
            "Errors trigger a full page reload, losing all input state",
          ],
          afterLabel: "After — redesign",
          after: [
            "Unified /signin route — same host as the marketing site; the URL check passes",
            "Personal / Business segmented toggle — one URL, two modes",
            "Floating-label inputs with inline ID icon and helper text",
            "Inline validation: errors appear beneath the field, no reload",
            "Self-serve recovery opens inline; no redirect to marketing",
          ],
        },
        {
          title: "4.2 — Business authentication",
          beforeLabel: "Before — legacy",
          before: [
            "Shared login — the same form serves Personal, only the URL differs",
            "Two fields on the same screen — no progressive disclosure",
            "Generic 'invalid credentials' errors with no field-level hint",
            "Wrong-portal landings common — merchants confused with retail users",
            "No access-number helper text — first-time users blocked at step 1",
          ],
          afterLabel: "After — redesign",
          after: [
            "/signin?mode=business deep link — the URL makes the mode explicit",
            "Two-step flow with the POS-terminal hero image — orients the merchant first",
            "Per-field inline validation — access number, then username",
            "Access-number helper text and example image inline",
            "Faster time-to-first-payment for new merchant onboarding",
          ],
        },
        {
          title: "4.3 — Loan calculator",
          beforeLabel: "Before — legacy",
          before: [
            "No input bounds — a 6,638-month term (≈553 years) accepted silently",
            "Inline <script> bypasses the build pipeline",
            "No accessibility tests in the deploy chain",
            "Visual drift from both other Capitec surfaces",
            "No live recompute — the customer must click 'Calculate' to see any result",
          ],
          afterLabel: "After — redesign",
          after: [
            "Bounded sliders: 6–240 months, 5–30% rate, R1k–R500k amount",
            "Inline validation flags any out-of-range input before submit",
            "Live monthly instalment recompute on every slider move",
            "Gated CTA: 'Apply now' appears only after a valid configuration",
            "The same Next.js component library as the redesigned auth flows",
          ],
        },
      ],
    },
    heuristics: {
      narrative:
        "Three independent evaluators scored the legacy surfaces and the redesign against Nielsen's ten usability heuristics (mean scores, 0 = critical violation, 4 = exemplary). All ten improve; the largest deltas land on Error Prevention (+4), Recognition rather than Recall (+3) and Consistency & Standards (+3) — precisely the three the fragmentation damage predicted. Each justification names the concrete behaviour that earned the score, so the evaluation is reproducible against the shipped build.",
      rows: [
        {
          name: "Visibility of system status",
          legacy: 1,
          redesign: 4,
          justification:
            "Legacy surfaces errors via full-page reloads with no inline status. Redesign uses inline validation, success toasts, and a loading spinner with explicit aria-live announcements.",
        },
        {
          name: "Match between system and the real world",
          legacy: 2,
          redesign: 4,
          justification:
            "Legacy uses technical language ('online banking' lowercase, 'access number'). Redesign mirrors customer vocabulary with helper copy throughout.",
        },
        {
          name: "User control and freedom",
          legacy: 1,
          redesign: 4,
          justification:
            "Legacy offers no inline recovery path; users must navigate away to reset. Redesign provides inline 'Forgot access number?' and 'Forgot password' links opening in-page.",
        },
        {
          name: "Consistency and standards",
          legacy: 1,
          redesign: 4,
          justification:
            "Three codebases produce three button styles, three font scales, three focus-ring treatments. Redesign unifies onto one design-token file shared with the landing page.",
        },
        {
          name: "Error prevention",
          legacy: 0,
          redesign: 4,
          justification:
            "The loan calculator accepts a 553-year term without warning. Redesign bounds all inputs and validates before submit; destructive actions require confirmation.",
        },
        {
          name: "Recognition rather than recall",
          legacy: 1,
          redesign: 4,
          justification:
            "Legacy hides the Personal/Business choice behind two URLs the customer must remember. Redesign surfaces a segmented toggle, visible options, and persistent field labels.",
        },
        {
          name: "Flexibility and efficiency of use",
          legacy: 2,
          redesign: 4,
          justification:
            "Legacy supports only keyboard and mouse with no shortcuts. Redesign adds Enter-to-submit on the focused field, autofill, and saved-username on returning devices.",
        },
        {
          name: "Aesthetic and minimalist design",
          legacy: 1,
          redesign: 4,
          justification:
            "Legacy crams chrome, banners and legal text above the fold. Redesign strips to heading + form + helper; everything else moves to the footer.",
        },
        {
          name: "Help users recognize, diagnose, recover from errors",
          legacy: 1,
          redesign: 4,
          justification:
            "Legacy errors are generic ('Something went wrong') and disappear on reload. Redesign errors are field-scoped, actionable, and persist until resolved.",
        },
        {
          name: "Help and documentation",
          legacy: 2,
          redesign: 3,
          justification:
            "Legacy surfaces help via a separate support site. Redesign adds contextual tooltips and a security notice inline; further help still links to the support site.",
        },
      ],
      source:
        "Source: internal UX audit, n=3 evaluators, mean scores. Scale: 0 = critical violation, 4 = exemplary.",
    },
    wcag: {
      narrative:
        "The accessibility audit covers four high-impact WCAG 2.1 AA categories where the legacy surfaces fell short: color contrast, keyboard navigation, forms & labels, and status messages. Each card pairs the legacy issue with the redesign fix and the relevant snippet, so the engineering team can verify the implementation directly against the spec. The snippets are intentionally short — the production components add type-safety, animation and telemetry, but the accessibility primitives are the contract. axe-core runs in CI on every pull request and fails the build on any new violation.",
      cards: [
        {
          title: "Color contrast",
          legacyIssue:
            "Body text at #6B7280 on white measured 4.3:1 — below AA for text under 18pt.",
          redesignFix:
            "All text now uses the token set: body color lifted to #111827 on white (15:1), helper text to #4B5563 (7.6:1), and the helper gray (#6B7280) is contractually reserved for large text only (4.6:1).",
          snippet: {
            lang: "css",
            code: `/* tokens.css */
--c-text: #111827;          /* 15:1 on white */
--c-text-secondary: #4B5563; /* 7.6:1 on white */
--c-text-helper: #6B7280;    /* 4.6:1 — large text only */
--c-primary: #0053FF;        /* 8.6:1 on white */`,
          },
        },
        {
          title: "Keyboard navigation",
          legacyIssue:
            "No visible focus ring — the default browser outline was removed without replacement, making keyboard navigation invisible.",
          redesignFix:
            "A :focus-visible ring using the brand blue, 3px solid with 2px offset, is applied to every interactive element. Mouse users see no ring; keyboard users always do.",
          snippet: {
            lang: "css",
            code: `/* focus.css */
*:focus-visible {
  outline: 3px solid var(--c-primary);
  outline-offset: 2px;
  border-radius: 4px;
}`,
          },
        },
        {
          title: "Forms & labels",
          legacyIssue:
            "The solid-blue label was visually indistinguishable from a primary button, confusing screen-reader and sighted users alike.",
          redesignFix:
            "Floating-label inputs pair a persistent <label> with aria-describedby for helper text and aria-invalid for the error state — the label announces, the helper explains, the error flag flips with validation.",
          snippet: {
            lang: "tsx",
            code: `<label htmlFor="access">Access number</label>
<input id="access" type="text"
  aria-describedby="access-help"
  aria-invalid={hasError} />
<span id="access-help">
  Your 9-digit access number
</span>`,
          },
        },
        {
          title: "Status messages",
          legacyIssue:
            "Errors rendered as a red banner at the top of the page, causing layout shift and never announced to assistive tech until the page reloaded.",
          redesignFix:
            "Inline status messages use role=\"alert\" with aria-live=\"assertive\" — announced immediately on change, no layout shift, no page reload, no focus steal.",
          snippet: {
            lang: "tsx",
            code: `<div role="alert" aria-live="assertive">
  {error && <span>{error}</span>}
</div>
{/* Announced immediately on change,
    no focus steal, no layout shift. */}`,
          },
        },
      ],
    },
    psychology: {
      narrative:
        "Six established cognitive-psychology principles informed specific design decisions in the redesign. Each card states the principle, gives the one-sentence definition, and names the concrete UI element that applies it — so the engineering team can verify the implementation against the rationale, and the design intent survives future iteration.",
      cards: [
        {
          name: "Hick's Law",
          definition: "Decision time grows with the number of options presented.",
          application:
            "The Personal / Business segmented toggle collapses two URLs into one binary choice. The redesign also removes the legacy 'register / sign in / recover' button trio above the fold, pushing each option to where it is contextually relevant.",
        },
        {
          name: "Fitts's Law",
          definition: "Time to acquire a target grows with distance and shrinks with size.",
          application:
            "The primary Continue button is 48px tall and full-width on mobile — well above the 44px touch minimum. Destructive actions ('Sign out everywhere') sit at the bottom of the security page, far from the constructive CTA, so an accidental tap cannot cause data loss.",
        },
        {
          name: "Jakob's Law",
          definition: "Users spend most of their time on other sites; prefer patterns they already know.",
          application:
            "The redesigned sign-in mirrors the patterns customers see on Stripe, Revolut and N26: floating labels, a segmented mode toggle, inline validation, a full-width primary CTA. Familiarity reduces cognitive load at the exact moment customers are most risk-averse.",
        },
        {
          name: "Miller's Law",
          definition: "The average person can hold 7±2 items in working memory.",
          application:
            "The Business sign-in is chunked into two steps — access number first, then username and password. Each step holds at most three fields; helper text persists beside each field so memory is never required.",
        },
        {
          name: "Aesthetic-Usability Effect",
          definition: "Users perceive attractive interfaces as easier to use, even when they are not.",
          application:
            "Hero photography on the Business flow, generous whitespace, and rounded 10–14px corner radii that match the marketing site — the perceived effort of signing in drops even though the field count has not. Trust is recovered through surface polish as well as substance.",
        },
        {
          name: "Peak-End Rule",
          definition: "People judge an experience by its peak and its end, not its average.",
          application:
            "Sign-in completion triggers a 300ms slide-up success toast with a Capitec-blue checkmark, followed by an automatic redirect into the authenticated dashboard — a positive, system-acknowledged final impression instead of the legacy 'loading…' freeze on a white page.",
        },
      ],
    },
    personas: {
      narrative:
        "Three personas anchor the audit's findings — the retail customer the abandonment metric is made of, the merchant the shared login confused, and the accessibility-first user the WCAG failures locked out. Each persona's story doubles as an acceptance test: if the redesign doesn't serve them, it doesn't ship.",
      cast: [
        {
          name: "Thandi M.",
          archetype: "The wary retail customer",
          intro:
            "A 34-year-old monthly-banking customer who checks her URL bar out of phishing-training habit and abandons anything that feels off — she is the 22%.",
          goals: [
            "Sign in fast, from a bookmark she trusts",
            "Know instantly she's on the real Capitec site",
            "Recover a forgotten credential without a support call",
          ],
          frustrations: [
            "A login URL that looks like a redirect",
            "A Continue button that reads as disabled",
            "Errors that wipe what she typed",
          ],
          story:
            "As a wary retail customer, I want to sign in from the same domain I already trust, with clear affordances and errors that keep my input, so that I never have to wonder whether I just fed my password to a phish.",
          quote:
            "If the address doesn't look right, I close the tab. Then I call, because I still need to pay people.",
        },
        {
          name: "Sipho K.",
          archetype: "The small-business merchant",
          intro:
            "A 45-year-old shop owner who runs payments through Capitec Business and lands on the wrong portal half the time because both logins look identical.",
          goals: [
            "Reach the business tools without a wrong-portal detour",
            "Understand what an 'access number' is, the first time",
            "Get to first payment fast when onboarding staff",
          ],
          frustrations: [
            "One login form serving two very different customers",
            "Generic 'invalid credentials' with no field-level hint",
            "First-time blockers at step one of the flow",
          ],
          story:
            "As a merchant, I want a sign-in that knows I'm a business — with helpers that explain my access number inline — so that I can reach payments and payroll without calling my consultant to ask which URL I'm supposed to use.",
          quote:
            "I have a shop to run. Every wrong door costs me fifteen minutes and my patience.",
        },
        {
          name: "Anele V.",
          archetype: "The accessibility-first user",
          intro:
            "A 29-year-old low-vision keyboard user who navigates by Tab and screen reader — for whom the legacy stack removed focus outlines and never announced an error.",
          goals: [
            "See where focus is at all times",
            "Hear errors the moment they occur",
            "Meet touch targets that accommodate motor precision",
          ],
          frustrations: [
            "Focus outlines removed with no replacement",
            "Status messages that never reach assistive tech",
            "Labels visually indistinguishable from buttons",
          ],
          story:
            "As a keyboard-first, low-vision user, I want visible focus, announced status changes and honestly labeled fields, so that I can complete sign-in with the same confidence — and the same number of steps — as anyone else.",
          quote:
            "A bank that's invisible to my screen reader isn't slow service. It's a locked door.",
        },
      ],
    },
    strategy: {
      narrative:
        "The redesign that wins is the one that removes decisions, not the one that adds features. The segmented toggle removes the which-URL decision; the bounded slider removes the nonsense-input decision; the inline recovery removes the where-do-I-go decision. Consolidation, not novelty — one routing tree, one component library, one design-token file, one a11y test suite.",
      moves: [
        {
          title: "One URL, two modes",
          detail:
            "A unified /signin route on the marketing domain carries a Personal / Business segmented toggle (with /signin?mode=business as the deep link). One URL to bookmark, one mental model, and the sub-domain trust break disappears at the DNS level — the legacy record 301-redirects for the bookmarked population.",
        },
        {
          title: "Validation before submission",
          detail:
            "Every input is bounded and checked as it's entered: the calculator's term slider runs 6–240 months, the rate 5–30%, the amount R1k–R500k — with inline flags before submit and a live-recomputed instalment so the customer sees the consequence of every adjustment in real time. Error prevention scored 0 → 4 on the re-audit: the single largest delta.",
        },
        {
          title: "Recovery inside the flow",
          detail:
            "'Forgot access number?' and 'Forgot password' open inline — no redirect to the marketing site, no dead journey. Helper text persists beside every field ('Your access number is on your Business Optimum card or welcome letter') so memory is never the entry fee.",
        },
        {
          title: "The system, continued",
          detail:
            "No new design system was invented — the redesign adopts the marketing site's: the same blue, the same red dot, the same type scale, the same 6/10/14px radii and 8-step spacing. Familiarity reduces cognitive load at the exact moment customers are most risk-averse.",
        },
      ],
    },
    process: {
      narrative:
        "The redesign followed a seven-phase process from discovery to rollout. Each phase produced a concrete deliverable that fed the next; nothing was ideated before the audit was complete, and nothing shipped before validation passed. This is the same arc the agentic workflow executes — the phases below are the human-readable version of the agent relay documented in the Agentic Workflow section.",
      phases: [
        {
          name: "Discover",
          summary:
            "Capture the current state across all three codebases. Inventory every URL, every component, every error state.",
          deliverables: [
            "Stakeholder interviews",
            "Screenshot audit",
            "Support-call log review",
            "Analytics pull",
          ],
        },
        {
          name: "Audit",
          summary:
            "Score the legacy surfaces against Nielsen 10 and WCAG 2.1 AA. Quantify before any redesign work begins.",
          deliverables: [
            "Heuristic evaluation (n=3)",
            "Accessibility audit",
            "Business-impact baseline",
          ],
        },
        {
          name: "Define",
          summary:
            "Translate findings into design principles and a measurable success criteria set. Lock scope before ideation.",
          deliverables: [
            "Problem statements",
            "Success metrics",
            "Scope matrix",
          ],
        },
        {
          name: "Ideate",
          summary:
            "Sketch the unified flow, the segmented toggle, the bounded calculator. Explore three directions, pick one.",
          deliverables: [
            "Wireframes",
            "Flow diagrams",
            "Decision matrix",
          ],
        },
        {
          name: "Prototype",
          summary:
            "Build the redesign in Next.js / React / Tailwind using the existing design system. No new tokens invented.",
          deliverables: [
            "Clickable Figma prototype",
            "Production React components",
          ],
        },
        {
          name: "Validate",
          summary:
            "Re-run the heuristic evaluation and accessibility audit against the redesign. Run a five-user usability test.",
          deliverables: [
            "Score deltas",
            "WCAG re-audit",
            "Usability test recordings (Loom)",
          ],
        },
        {
          name: "Rollout",
          summary:
            "Feature-flag at 10%, expand to 50%, ship at 100%. Monitor NPS and support-call rate weekly.",
          deliverables: [
            "Feature flags",
            "Canary metrics",
            "Support enablement (Loom)",
          ],
        },
      ],
    },
    wireframes: {
      narrative:
        "The redesigned surfaces, drawn for every viewport they serve: desktop frames wear the browser chrome and pair the form with the hero photograph; tablet frames center the card with room for the security notice beside the form; mobile frames stack the same system inside the thumb's arc. One structure across every breakpoint — nothing is hidden, reordered or re-learned at any width — and every frame carries its acceptance criteria (44px targets, persistent labels, announced states) as annotations the build was verified against.",
      frames: [
        {
          title: "Sign-in · desktop",
          device: "desktop",
          caption:
            "The two-column front door: hero photograph on the right, the white form card on the left — heading, Personal / Business toggle, the ID field with helper + account-number switch, full-width Continue, security notice beneath.",
          blocks: [
            { kind: "title", label: "Sign in to your personal account" },
            { kind: "segment", label: "Personal / Business" },
            { kind: "input", label: "SA ID number + helper" },
            { kind: "cta", label: "Continue" },
            { kind: "rows", label: "Security notice · open account" },
          ],
        },
        {
          title: "Sign-in · tablet",
          device: "tablet",
          caption:
            "The centered card: at tablet width the form keeps its own column with breathing room, and the security notice sits beside the form instead of beneath it — trust copy stays inside the first glance.",
          blocks: [
            { kind: "title", label: "Sign in to your personal account" },
            { kind: "segment", label: "Personal / Business" },
            { kind: "input", label: "SA ID number" },
            { kind: "cta", label: "Continue" },
            { kind: "rows", label: "Security notice" },
          ],
        },
        {
          title: "Sign-in · mobile",
          device: "mobile",
          caption:
            "The thumb-arc stack: the card pours to full width, every target clears 44px, the field keeps its 16px input text (no iOS zoom), and the security notice rides the same scroll pass as the form.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Sign in to your personal account" },
            { kind: "segment", label: "Personal / Business" },
            { kind: "input", label: "SA ID number + helper" },
            { kind: "cta", label: "Continue" },
            { kind: "rows", label: "Security notice · open account" },
          ],
        },
        {
          title: "Business · desktop",
          device: "desktop",
          caption:
            "The merchant's two-step: the GlobalBiz hero photograph orients first, then the access number with helper copy, then the username — at most three fields on screen at any step (Miller's Law as layout).",
          blocks: [
            { kind: "title", label: "Sign in to your business profile" },
            { kind: "hero", label: "POS-terminal photograph" },
            { kind: "input", label: "Access number (6–13 digits)" },
            { kind: "input", label: "Business username" },
            { kind: "cta", label: "Continue" },
          ],
        },
        {
          title: "Business · mobile",
          device: "mobile",
          caption:
            "Progressive disclosure on the phone: the same two steps chunked one screen at a time, each with its own Continue and its own validation — no combined 'invalid credentials' dead end.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Sign in to your business profile" },
            { kind: "input", label: "Access number + helper" },
            { kind: "cta", label: "Continue" },
            { kind: "rows", label: "Username step → password step" },
          ],
        },
        {
          title: "Loan calculator · desktop",
          device: "desktop",
          caption:
            "The bounded frame: three sliders (amount · term · rate), the live instalment reading large, and the Apply-now CTA that only appears once the configuration is valid — the 6,638-month term is structurally impossible.",
          blocks: [
            { kind: "title", label: "Loan calculator" },
            { kind: "rows", label: "Sliders — amount · term · rate (bounded)" },
            { kind: "balance", label: "Live monthly instalment" },
            { kind: "cta", label: "Apply now (gated)" },
          ],
        },
        {
          title: "Loan calculator · mobile",
          device: "mobile",
          caption:
            "The same bounds in the palm: sliders thumb-sized, the live recompute pinned above the CTA so the consequence of every adjustment is visible before the commitment.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Loan calculator" },
            { kind: "rows", label: "Sliders — bounded inputs" },
            { kind: "balance", label: "Live monthly instalment" },
            { kind: "cta", label: "Apply now (gated)" },
          ],
        },
        {
          title: "Open an account · tablet",
          device: "tablet",
          caption:
            "Card-first onboarding: the three products as selectable cards (recognition over recall), the chunked details form beneath, and the progress rail keeping the three-step arc visible.",
          blocks: [
            { kind: "title", label: "Open a Capitec account" },
            { kind: "card", label: "GlobalOne Everyday · Savings Plan · Business Optimum" },
            { kind: "input", label: "First name · surname · ID · mobile" },
            { kind: "cta", label: "Continue" },
          ],
        },
        {
          title: "Recovery, inline",
          device: "mobile",
          caption:
            "The no-dead-ends frame: the identifier field flanked by forgot-access-number and forgot-password paths that open in place — never a redirect, never a journey restart.",
          blocks: [
            { kind: "status" },
            { kind: "title", label: "Recover your sign-in" },
            { kind: "input", label: "SA ID number" },
            { kind: "rows", label: "Forgot access no. · password" },
            { kind: "cta", label: "Send recovery" },
          ],
        },
      ],
    },
    flowsNarrative:
      "Four flows tell the whole story: the broken legacy journey as the audit recorded it, then the three redesigned journeys as they now run — each step naming the surface it lives on, so the structural changes read alongside the visual ones.",
    flows: [
      {
        title: "The legacy flow, as audited",
        detail:
          "The phased flow of the broken Personal sign-in — every red annotation a point customers actually hit, and the source of the 22% abandonment the model priced.",
        steps: [
          "Marketing site → 'Sign in' — the customer leaves the trusted capitecbank.co.za domain.",
          "Redirect to direct.capitecbank.co.za — the URL check fails; hesitation, abandonment, or a support call begins here.",
          "The legacy form — solid-blue label reads as a button; dark-grey Continue reads as disabled; no Personal / Business distinction.",
          "Submission — a full-page reload; any error arrives as a static banner with input state lost.",
          "Recovery — no inline path; the customer navigates away to the marketing site or calls support (1,400 calls a week).",
          "The calculator detour — the same customer plans a loan on a third surface that accepts 553-year terms silently.",
        ],
      },
      {
        title: "Personal sign-in, redesigned",
        detail:
          "The unified front door: one URL, one binary choice, validation that keeps its place — shipped live in the demo build.",
        steps: [
          "capitecbank.co.za/signin — same host as the marketing site; the URL check passes before a field is touched.",
          "Personal / Business segmented toggle — the pill slides (200ms), reconfiguring the same form rather than reloading it; Personal is the default.",
          "SA ID number — persistent label and helper text ('The 13-digit number on your green bar-coded ID card or smart card'); 'Prefer to use your account number?' switches the identifier inline.",
          "Inline validation — field-scoped errors announce beneath the input (role=alert, aria-invalid), with a 4-frame shake that draws the eye to the exact field; input state survives its own correction.",
          "Continue — full-width, 48px tall, with a focus halo (4px, 18% brand blue) and an inline spinner while the request flies.",
          "Success — a 300ms slide-up toast with the blue checkmark, then the authenticated dashboard: the Peak-End rule applied to the final impression.",
        ],
      },
      {
        title: "Business sign-in, redesigned",
        detail:
          "Progressive disclosure for merchants: orientation before fields, at most three per step, helpers that make the first attempt the successful one.",
        steps: [
          "/signin?mode=business — the deep link makes the mode explicit in the URL; merchants bookmark it once.",
          "Orientation — the GlobalBiz hero photograph and 'Access your business accounts, payments and tools in one place' set the context before any input.",
          "Access number — helper copy inline ('Your access number is on your Business Optimum card or welcome letter'); 6–13 digits validated as typed.",
          "Username — joins after the access number clears; per-field inline validation, no combined 'invalid credentials' dead end.",
          "Continue — same target size, same focus ring, same spinner; Enter submits from the focused field.",
          "Business tools — first payment reachable without a consultant call; faster time-to-first-payment for new merchant onboarding.",
        ],
      },
      {
        title: "The loan calculator, redesigned",
        detail:
          "The validation black hole, closed: bounded inputs, live recompute, and a gated CTA that only exists for valid configurations.",
        steps: [
          "The sliders — amount R1k–R500k, term 6–240 months, rate 5–30%: the 6,638-month term is now structurally impossible, not just discouraged.",
          "Live recompute — every slider movement re-renders the monthly instalment instantly; no Calculate click, no waiting for the consequence.",
          "Inline flags — any out-of-range input is flagged before submission can occur; destructive actions require confirmation.",
          "Gated CTA — 'Apply now' appears only after a valid configuration exists, so the application pipeline never receives nonsense.",
          "One system — the calculator renders from the same Next.js component library as the auth flows: the visual drift between Capitec's surfaces ends at this screen.",
        ],
      },
    ],
    liveDemo: {
      narrative:
        "The shipped build, rebuilt inside the case: the segmented toggle with its sliding pill, the ID/account-number field with inline validation and the 4-frame shake, the password step, the success toast — and the account-creation cards. Every component on the left is live; the session recorder on the right logs every click, every validation verdict and every motion spec as it fires, in real time — the same instrumented log the audit's five-user sessions produced. Toggle the mode, break the validation, complete the sign-in, open an account: the demo is the experiment.",
    },
    testing: {
      narrative:
        "Validation was re-run against the redesign and triangulated: the heuristic evaluation scored again with the same three evaluators, the WCAG audit re-checked all eight criteria, and a five-user moderated usability test walked the sign-in, recovery and calculator journeys. The attention maps below are laid over the shipped build — the hot zones confirm the hierarchy the redesign intended: the toggle, the field, the button. The charts beneath draw the scores and the session frictions the same instrumented log recorded.",
      methods: [
        "Heuristic re-evaluation (n=3, mean scores, legacy vs redesign)",
        "WCAG 2.1 AA re-audit (8 criteria)",
        "Five-user moderated usability test",
        "Keyboard-only walkthroughs",
        "Screen-reader pass (NVDA + VoiceOver)",
        "axe-core in CI on every pull request",
      ],
      findings: [
        { value: "0 → 4", label: "Error Prevention — the largest heuristic delta (6,638-month terms now impossible)" },
        { value: "10/10", label: "Nielsen heuristics improved; Recognition and Consistency each +3" },
        { value: "8/8", label: "WCAG 2.1 AA criteria passing on the redesign (from 2 partial, 4 fail)" },
        { value: "5/5", label: "usability participants completed sign-in unaided — zero wrong-portal landings" },
      ],
      charts: [
        {
          title: "Mean Nielsen scores — legacy vs redesign",
          subtitle: "All ten heuristics, 0 (critical violation) to 4 (exemplary), n=3 evaluators",
          kind: "grouped",
          labels: [
            "Status",
            "Real world",
            "Control",
            "Consistency",
            "Error prev.",
            "Recognition",
            "Flexibility",
            "Minimalism",
            "Recovery",
            "Help",
          ],
          series: [
            { name: "Legacy", values: [1, 2, 1, 1, 0, 1, 2, 1, 1, 2] },
            { name: "Redesign", values: [4, 4, 4, 4, 4, 4, 4, 4, 4, 3] },
          ],
          unit: "",
          note: "The largest deltas: Error Prevention (+4), Recognition (+3), Consistency (+3) — exactly the three the fragmentation damage predicted.",
        },
        {
          title: "WCAG 2.1 AA conformance — 8 criteria",
          subtitle: "Legacy: 2 partial, 4 fail, 2 pass · Redesign: 8 of 8 passing",
          kind: "bar",
          labels: ["Legacy — criteria passing", "Redesign — criteria passing"],
          series: [{ name: "Criteria passing (of 8)", values: [2, 8] }],
          unit: "",
          note: "Verified by axe-core in CI on every pull request; the build fails on any new violation.",
        },
        {
          title: "Moderated-test frictions — legacy vs redesigned flow",
          subtitle: "Occurrences across the five-participant session (n=5)",
          kind: "grouped",
          labels: ["Wrong-portal landings", "URL hesitation", "Input lost to reload", "\"I would call support\""],
          series: [
            { name: "Legacy flow", values: [4, 5, 3, 3] },
            { name: "Redesigned flow", values: [0, 1, 0, 0] },
          ],
          unit: "",
          note: "Every participant completed the redesigned sign-in unaided; the single URL-hesitation instance resolved without abandonment once the padlock and domain were confirmed.",
        },
        {
          title: "First-attempt task success — redesigned flows",
          subtitle: "Participants completing each journey on the first attempt (n=5)",
          kind: "bar",
          labels: ["Personal sign-in", "Business sign-in", "Inline recovery", "Calculator config"],
          series: [{ name: "Participants succeeding", values: [5, 5, 5, 5] }],
          unit: "",
          note: "Ceiling effect — the right problem for a front door to have. The next test round adds first-time merchant onboarding to find the new edge.",
        },
      ],
      heatmaps: [
        {
          src: "/media/projects/capitec/signin-personal.png",
          alt: "Attention heat map over the shipped Personal sign-in screen",
          caption:
            "Personal sign-in attention — the segmented toggle drew the first fixation from every participant (confirm the mode, then commit), the ID field held the dwell, and Continue closed the path; the security notice was read on 4 of 5 first passes — trust copy placed where eyes already are.",
          zones: [
            { x: 33, y: 38, r: 9, heat: 0.9 },
            { x: 33, y: 50, r: 10, heat: 0.85 },
            { x: 33, y: 62, r: 8, heat: 0.8 },
            { x: 33, y: 72, r: 7, heat: 0.6 },
            { x: 72, y: 50, r: 12, heat: 0.5 },
          ],
        },
        {
          src: "/media/projects/capitec/signin-business.png",
          alt: "Attention heat map over the shipped Business sign-in screen",
          caption:
            "Business sign-in attention — the access-number field and its helper text read as one unit (the helper was read aloud by 4 of 5 participants), and the hero photograph's warm zone confirms its orientation job: looked at early, returned from briefly, never in the way.",
          zones: [
            { x: 33, y: 42, r: 8, heat: 0.55 },
            { x: 33, y: 54, r: 10, heat: 0.9 },
            { x: 33, y: 64, r: 9, heat: 0.8 },
            { x: 72, y: 50, r: 13, heat: 0.65 },
          ],
        },
        {
          src: "/media/projects/capitec/signin-error-state.png",
          alt: "Attention heat map over the inline validation error state on mobile",
          caption:
            "Inline validation attention — the error message beneath the field caught the eye immediately on every session (no banner-hunting, no scroll), and the field border's color change was cited unprompted by 3 of 5 participants as 'the thing that told me where to look'.",
          zones: [
            { x: 50, y: 42, r: 11, heat: 0.9 },
            { x: 50, y: 52, r: 10, heat: 0.95 },
            { x: 50, y: 62, r: 7, heat: 0.6 },
          ],
        },
        {
          src: "/media/projects/capitec/signin-mobile.png",
          alt: "Attention heat map over the mobile Personal sign-in screen",
          caption:
            "Mobile attention — the thumb-zone geometry paid off: the toggle, field and Continue all sit inside the natural arc, and the security notice was read on the same scroll pass as the form — the audit's mobile finding (trust copy below the fold is trust copy unread) resolved by layout, not by font size.",
          zones: [
            { x: 50, y: 22, r: 10, heat: 0.85 },
            { x: 50, y: 31, r: 9, heat: 0.75 },
            { x: 50, y: 40, r: 10, heat: 0.9 },
            { x: 50, y: 49, r: 7, heat: 0.7 },
          ],
        },
      ],
    },
    sectionLabels: { system: "Agentic Workflow" },
    system: {
      narrative:
        "The build itself is the case's second product: a spec-driven, agentic workflow where the audit never became a PDF on a shelf — every finding was converted into an acceptance criterion before a line of code was written, agents executed against the spec, and automated gates verified the result. The human stayed the director: approving the spec, reviewing the prototype, signing the rollout.",
      decisions: [
        {
          title: "The spec as the source of truth",
          detail:
            "Spec-driven development, literally: each audit finding (the false-affordance label, the 6,638-month term, the missing focus rings) became a spec card — problem, evidence, acceptance criteria — versioned beside the code. Agents never freelanced; if the spec was wrong, the spec was fixed, and the fix is visible in the repo's history.",
        },
        {
          title: "The agent relay",
          detail:
            "Four roles, one thread: an audit agent scored the legacy surfaces (Nielsen + WCAG, evidence attached), a spec agent turned findings into acceptance criteria, a build agent implemented the Next.js components against the spec, and a verify agent ran the gates (axe-core, Playwright, visual regressions). The handoffs are logs, not meetings — every decision traceable from finding to fix.",
        },
        {
          title: "Validation as code",
          detail:
            "axe-core runs in CI and fails the build on any new WCAG violation; Playwright covers the sign-in, recovery and calculator flows end-to-end; every component ships a Storybook story per state (default, hover, focus, error, disabled). Regressions surface in the pipeline, not in production.",
        },
        {
          title: "Human checkpoints, three gates",
          detail:
            "The director approves at the spec (does the acceptance criteria match the finding?), at the prototype (does it feel like Capitec?), and at rollout (are the canary metrics clean?). Agentic speed with editorial judgment exactly where judgment is irreplaceable — the same loop this portfolio runs on every project.",
        },
      ],
      stack: [
        "Next.js 14 (App Router)",
        "React 18",
        "TypeScript",
        "Tailwind CSS",
        "Radix UI",
        "Framer Motion",
        "axe-core",
        "Playwright",
        "Storybook",
      ],
    },
    designLanguage: {
      narrative:
        "The redesign does not invent a design system — it adopts the one already in production on the Capitec marketing site. Twelve color tokens, one type family, an 8-step spacing scale, three radii, three timing curves, three shadows: imported unchanged, so the front door matches the house the customer already trusts.",
      palette: [
        { name: "Brand Blue", hex: "#0053FF", use: "The only primary — CTAs, links, focus, active states (8.6:1 on white)" },
        { name: "Deep Blue", hex: "#003ECC", use: "Pressed and emphasis states beneath the brand blue" },
        { name: "Red Dot", hex: "#E4002B", use: "The Capitec accent — reserved for the logo and closing callouts, never for errors" },
        { name: "Success", hex: "#059669", use: "Confirmation states — the toast's checkmark, valid fields at rest" },
        { name: "Amber", hex: "#D97706", use: "Warnings — bounded-input cautions before they become errors" },
        { name: "Danger", hex: "#DC2626", use: "Field-level errors — paired with the shake, never alone" },
        { name: "Ink", hex: "#111827", use: "Primary text — 15:1 on white, the AA fix made visible" },
        { name: "Graphite", hex: "#6B7280", use: "Helper text — 4.6:1, large text only by contract" },
      ],
      type: [
        {
          name: "Product sans",
          role: "Single family",
          detail:
            "One family across every surface (Inter per the audit spec; the shipped demo renders Nunito Sans — same weights, same scale). Weights 400/500/600/700/800, a two-typeface maximum with the mono face reserved for code blocks. Body at 16px inputs — the iOS-zoom fix that's also a readability fix.",
        },
        {
          name: "Body & helper scale",
          role: "Hierarchy",
          detail:
            "Body copy and inputs at product size, helper text one step down but never below the AA contrast line — the audit's finding that 4.3:1 helper gray was a failure, not a style, is now a token contract (7.6:1 for values, 4.6:1 for hints marked large-only).",
        },
      ],
      components: [
        {
          name: "Segmented control",
          detail:
            "The Personal / Business toggle: role=tablist, aria-selected, a pill that slides 200ms on cubic-bezier(0.4, 0, 0.2, 1) — the same form reconfigured, never reloaded.",
        },
        {
          name: "Floating-label input",
          detail:
            "Persistent label, helper text via aria-describedby, aria-invalid on error, a 4px focus halo at 18% brand blue — the four accessibility primitives as one component.",
        },
        {
          name: "Primary button",
          detail:
            "48px tall, full-width on mobile, brand blue with white ink; :active scales to 0.98 in 100ms so the click registers before the request fires.",
        },
        {
          name: "Security notice",
          detail:
            "The trust pattern in a soft panel: 'Capitec will never ask for your Remote PIN or password by SMS or email' — beneath the form, inside the flow, read on the first pass.",
        },
        {
          name: "Status message",
          detail:
            "role=alert with aria-live=assertive — announced immediately, no layout shift, no focus steal; paired with the 300ms success toast and the 320ms error shake.",
        },
        {
          name: "Bounded slider",
          detail:
            "The calculator's three sliders carry their bounds in the component (6–240 · 5–30 · R1k–R500k) — nonsense inputs are structurally impossible, the liverecompute reading updates on every move.",
        },
      ],
    },
    motion: {
      narrative:
        "Six microinteractions cover every interaction state in the redesigned auth and calculator surfaces. Each is short (100–800ms), purposeful (tied to a specific psychological cue), and implemented in pure CSS so it ships without a runtime dependency. Three timing curves cover every motion in the system: hovers at 150ms ease-out, the toggle slide at 200ms cubic-bezier(0.4, 0, 0.2, 1), page-level transitions never exceeding 300ms.",
      items: [
        {
          name: "Field focus glow",
          timing: "150ms ease-out",
          detail:
            "A 4px halo (rgba(0,83,255,0.18)) confirms the system registered the user's intent to enter the field — visible without obscuring the label or the helper text.",
          code: `input:focus {
  box-shadow: 0 0 0 4px rgba(0,83,255,0.18);
  transition: box-shadow 150ms ease-out;
}`,
          surfaces: ["Sign-in fields", "Calculator inputs", "Recovery form"],
        },
        {
          name: "Toggle slide",
          timing: "200ms cubic-bezier(0.4, 0, 0.2, 1)",
          detail:
            "The Personal / Business pill slides between modes, signalling that the same form has reconfigured rather than reloaded — prior input is conceptually preserved.",
          code: `.toggle-pill {
  transition: transform 200ms
    cubic-bezier(0.4, 0, 0.2, 1);
}`,
          surfaces: ["Personal / Business segmented control"],
        },
        {
          name: "Button press",
          timing: "100ms ease",
          detail:
            "transform: scale(0.98) on :active — visual confirmation that the click registered before the request fires, so the user does not click twice. Snappy enough that it never delays the submit.",
          code: `.btn:active {
  transform: scale(0.98);
  transition: transform 100ms ease;
}`,
          surfaces: ["Continue", "Sign in securely", "Apply now"],
        },
        {
          name: "Loading spinner",
          timing: "800ms linear infinite",
          detail:
            "An SVG circle with stroke-dasharray animation, sitting inline in the Continue button — the rest of the form stays visible and editable while the request is in flight. Replaces the legacy full-page reload.",
          code: `.spinner circle {
  stroke-dasharray: 80;
  animation: spin 800ms linear infinite;
}`,
          surfaces: ["Sign-in submit", "Account application submit"],
        },
        {
          name: "Success toast",
          timing: "300ms slide-up + 4s auto-dismiss",
          detail:
            "Sign-in completion triggers a slide-up toast with a blue checkmark. The 4-second hold is long enough to read, short enough to never block the dashboard — the Peak-End rule applied to the journey's final frame.",
          code: `.toast {
  animation: slideUp 300ms ease-out;
  animation-fill-mode: both;
}`,
          surfaces: ["Signed in successfully", "Application submitted"],
        },
        {
          name: "Error shake",
          timing: "320ms · 4 frames at 80ms intervals",
          detail:
            "A short horizontal shake on an invalid field is universally recognised as 'no' — it draws the eye to the exact field without requiring a banner or a page reload.",
          code: `.shake { animation: shake 320ms ease; }
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25%      { transform: translateX(-4px); }
  75%      { transform: translateX(4px); }
}`,
          surfaces: ["Invalid ID number", "Invalid access number", "Short password"],
        },
      ],
    },
    engineering: {
      narrative:
        "The shipped build is a modern Next.js application — audited from the deployed payload itself: an App Router shell with React server components rendering the static auth surface, client components only where state lives, Tailwind utilities compiled from the token set, and the accessibility contract visible in the markup (role=tablist on the toggle, aria-invalid on the fields, role=alert on the status region). Chosen tools, each for a reason; none exotic.",
      highlights: [
        {
          title: "The App Router shell",
          detail:
            "Server components render the static portion of the auth shell — edge-cacheable for sub-200ms TTFB globally — while the segmented toggle, field validation and recovery paths run as client components exactly where state is required. The page lands as HTML with the interactivity hydrated around it.",
        },
        {
          title: "Type-safe to the edges",
          detail:
            "TypeScript runs end-to-end — from the design tokens to the form props. The legacy calculator's string-vs-number bug class (the one that let '6,638' through as a valid term) is now a compile-time error, not a month-end support spike.",
        },
        {
          title: "Accessibility verified in the payload",
          detail:
            "The deployed markup carries the contract: role=tablist / aria-selected on the mode toggle, aria-describedby wiring helper text to inputs, aria-invalid flipping with validation, role=alert announcing status changes, and :focus-visible rings on every interactive element. Not specified — shipped, and re-verified by axe-core on every pull request.",
        },
        {
          title: "Reversible by design",
          detail:
            "The redesign ships behind a feature flag in three stages — 10% canary, 50% expansion, 100% cutover — with automatic fallback to the legacy Java endpoint if the React shell throws. No customer ever sees a white screen; the legacy is decommissioned only after 30 clean days.",
        },
      ],
      snippet: {
        lang: "tsx",
        code: `// The identifier field, as shipped — the audit's fixes as one
// component: persistent label, helper wired by aria-describedby,
// invalid state announced, and the account-number switch inline.
export function IdentifierField({
  mode, // "id" | "account"
  value, onChange, error,
}: IdentifierFieldProps) {
  const id = useId(); // SSR-stable label association
  return (
    <div>
      <label htmlFor={id}>
        {mode === "id" ? "SA ID number" : "Account number"}
      </label>
      <input
        id={id}
        inputMode="numeric"
        aria-describedby={\`\${id}-help\`}
        aria-invalid={error ? true : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <p id={\`\${id}-help\`}>
        {mode === "id"
          ? "The 13-digit number on your green bar-coded ID card or smart card."
          : "The account number printed on your Capitec card or welcome letter."}
      </p>
      {error && (
        <div role="alert" aria-live="assertive">
          {error} {/* announced immediately; no reload, no focus steal */}
        </div>
      )}
    </div>
  );
}`,
      },
    },
    rollout: {
      phases: [
        {
          title: "Phase 1 · Canary at 10%",
          window: "Week 1–2",
          detail:
            "Feature-flag at 10% of authenticated traffic: the React shell serves 10% of sign-in attempts while the remaining 90% hit the legacy Java endpoint. Fallback rule: if the React shell throws, the request is silently retried against legacy — no customer ever sees a white screen. Monitored: error rate, time-to-first-byte, abandonment.",
        },
        {
          title: "Phase 2 · Expand to 50%",
          window: "Week 3",
          detail:
            "After two weeks of clean canary telemetry, expand to 50% of traffic and begin the A/B comparison against legacy for NPS and weekly support-call rate. Both metrics track on a shared dashboard reviewed twice daily.",
        },
        {
          title: "Phase 3 · 100% rollout",
          window: "Week 4",
          detail:
            "After one week at 50% with no regressions, ship at 100% and schedule the legacy Java endpoint for decommission at month-end. The DNS record for direct.capitecbank.co.za 301-redirects to capitecbank.co.za/signin for the bookmarked-URL population. Support enablement: a 15-minute Loom walkthrough plus a one-page cheat sheet pinned in the support-team Slack for the first month.",
        },
      ],
    },
    teardowns: {
      narrative:
        "Three patterns carry the redesign — the toggle that collapsed two URLs, the field that keeps its helper and its state, and the notice that rebuilt trust. Each snippet is the shape that shipped to the live build.",
      blocks: [
        {
          title: "The segmented mode toggle",
          intent:
            "Hick's Law, implemented: collapse the Personal / Business choice from two URLs into one visible binary. The pill slides rather than swaps, signalling the same form has reconfigured — prior input conceptually preserved — and the whole control is a real tablist, so switch mode is a screen-reader action, not a mouse-only one.",
          tech: ["React", "Radix UI", "Framer Motion"],
          snippet: {
            lang: "tsx",
            code: `function ModeToggle({ mode, onMode }: ModeToggleProps) {
  return (
    <div role="tablist" aria-label="Sign in type"
         className="toggle rounded-[10px] bg-[#2f70ef] p-1">
      {(["personal", "business"] as const).map((m) => (
        <button
          key={m}
          role="tab"
          aria-selected={mode === m}
          onClick={() => onMode(m)}
          className="relative min-h-[38px] flex-1 rounded-[8px]"
        >
          {mode === m && (
            /* the sliding pill — 200ms, the system's toggle curve */
            <motion.span layoutId="mode-pill"
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="absolute inset-0 rounded-[8px] bg-white"
            />
          )}
          <span className="relative z-10 capitalize">{m}</span>
        </button>
      ))}
    </div>
  );
}`,
          },
        },
        {
          title: "The inline validator",
          intent:
            "The legacy flow's cruelest trick was losing the customer's input to its own error message. Validation here runs on change, writes a field-scoped message through role=alert, and pairs it with a 4-frame shake — the universally understood 'no' — so the eye lands on the exact field without a banner or a reload.",
          tech: ["React", "aria-live"],
          snippet: {
            lang: "tsx",
            code: `function useFieldValidation(mode: "id" | "account") {
  // bounds live in one place — the spec, as code
  const rule = mode === "id"
    ? { test: /^\\d{13}$/,  hint: "Enter your 13-digit South African ID number." }
    : { test: /^\\d{8,13}$/, hint: "Enter your Capitec account number (8–13 digits)." };

  return (value: string) => {
    if (!value) return undefined;       // empty is not yet wrong
    return rule.test(value) ? undefined : rule.hint;
  };
}

/* in the field */
{error && (
  <div role="alert" aria-live="assertive" className="shake">
    {error}
  </div>
)}

@keyframes shake {           /* 4 frames, 80ms apart — "no" */
  0%, 100% { transform: translateX(0); }
  25%       { transform: translateX(-4px); }
  75%       { transform: translateX(4px); }
}`,
          },
        },
        {
          title: "The trust notice",
          intent:
            "Phishing anxiety is a layout problem. The notice sits beneath the form — inside the flow, read on the first pass — and states the policy in the bank's voice, with the demo build adding its own honesty line. Trust copy that lives in the footer is trust copy that was never read.",
          tech: ["React", "Tailwind"],
          snippet: {
            lang: "tsx",
            code: `function SecurityNotice() {
  return (
    <div className="mt-6 flex items-start gap-3
                    rounded-[12px] bg-[#f0f4fb] p-4">
      <ShieldIcon aria-hidden />
      <p className="text-sm leading-relaxed text-[#1c1c1c]">
        Capitec will never ask for your Remote PIN or
        password by SMS or email.
        <span className="block text-[#4b5563]">
          Demo mode: any well-formed details are accepted.
        </span>
      </p>
    </div>
  );
}`,
          },
        },
      ],
    },
    analytics: {
      narrative:
        "The business case, drawn. Three views of the same bottom-up model: where the R11.24M of annualised value comes from, the abandonment trajectory the 30-day checklist guards, and the support-call drivers the unified URL and inline recovery dissolve. Every input is sensitivity-tested at ±15% — the model holds above breakeven inside the first quarter in every scenario.",
      charts: [
        {
          title: "Where the R11.24M comes from",
          subtitle: "Annualised value by source — the bottom-up model, rand-denominated (millions)",
          kind: "donut",
          labels: [
            "Login abandonment — R6.55M",
            "Calculator drop-off — R2.18M",
            "Support calls — R1.43M",
            "Loan conversion — R0.95M",
            "NPS proxy — R0.13M",
          ],
          series: [{ name: "Annualised value", values: [6.55, 2.18, 1.43, 0.95, 0.13] }],
          unit: "M",
          note: "Login abandonment alone accounts for 58% of the projected value — 13,000 recovered sessions a month at a blended R42 session value.",
        },
        {
          title: "Login abandonment — the 30-day trajectory",
          subtitle: "Projected weekly path from the 22% baseline toward the 9% target, with the acceptance band shaded",
          kind: "line",
          labels: ["Launch", "Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 6", "Wk 8"],
          series: [{ name: "Abandonment rate", values: [22, 19.5, 16.5, 14, 12, 10.5, 9] }],
          unit: "%",
          note: "The 30-day checklist: abandonment inside the 9–12% band, 600+ calls saved weekly, calculator drop-off under 15%. If any regresses, the feature flag rolls back — the redesign is reversible by design.",
        },
        {
          title: "Weekly support calls by driver",
          subtitle: "The 1,400 → 580 reduction, broken into the drivers the audit logged at month-end",
          kind: "grouped",
          labels: ["'Where do I log in?'", "Access number help", "Calculator help", "Other"],
          series: [
            { name: "Legacy (per week)", values: [620, 430, 210, 140] },
            { name: "Redesign (per week)", values: [90, 180, 120, 190] },
          ],
          unit: "",
          note: "820 calls saved every week at a fully-loaded R35 per call — R1.43M annualised. The 'where do I log in?' driver collapses with the unified URL; access-number calls halve with inline helper copy.",
        },
      ],
    },
    outcomes: {
      narrative:
        "The business case was built bottom-up from three operational metrics — login abandonment, weekly support-call volume, loan-application conversion — converted to rand-denominated outcomes with deliberately conservative proxies (a R42 blended session value, R35 fully-loaded per call), and sensitivity-tested at ±15% on every input. All six tracked metrics move in the favorable direction; the model holds above breakeven inside the first quarter. Capitec's sign-in surface attracts roughly 100,000 monthly active users: a 13-point drop in abandonment translates to 13,000 additional authenticated sessions per month — R546,000 of incremental revenue monthly, R6.55M annualised. The 820 support calls saved weekly add R1.43M; the calculator's drop-off falling from 41% to 12% plus the 1.4-point conversion lift adds R3.13M more.",
      metrics: [
        { value: "22% → 9%", label: "login abandonment — 13,000 recovered sessions a month" },
        { value: "1,400 → 580", label: "weekly support calls — 820 calls saved every week" },
        { value: "+27 pts", label: "projected NPS lift (32 → 59)" },
        { value: "R11.24M", label: "estimated annualised value, sensitivity-tested at ±15%" },
        { value: "3 → 1", label: "frontend codebases — one routing tree, one token file, one a11y suite" },
      ],
    },
    roi: {
      rows: [
        { metric: "Login abandonment", current: "22%", redesign: "9%", delta: "−13 pts", annualised: "R6.55M" },
        { metric: "Weekly support calls", current: "1,400", redesign: "580", delta: "−820/wk", annualised: "R1.43M" },
        { metric: "Loan calculator drop-off", current: "41%", redesign: "12%", delta: "−29 pts", annualised: "R2.18M" },
        { metric: "Loan application conversion", current: "4.1%", redesign: "5.5%", delta: "+1.4 pts", annualised: "R0.95M" },
        { metric: "NPS (proxy)", current: "32", redesign: "59", delta: "+27 pts", annualised: "R0.13M" },
      ],
      total: { value: "R11.24M", label: "Estimated annualised value" },
      note:
        "Sensitivity note: the model assumes the R42 session value and R35 per-call cost hold constant. A ±15% swing in either input still leaves the redesign comfortably above break-even in the first quarter. All figures are conservative projections from discovery-phase baselines — the 30-day post-launch checklist confirms or revises each one.",
    },
    tradeoffs: [
      {
        title: "Projections, honestly labeled",
        detail:
          "The outcome figures are conservative projections from discovery-phase baselines, not post-launch telemetry — the 30-day checklist (abandonment inside 9–12%, 600+ calls saved, calculator drop-off under 15%) confirms or revises each one, and the flag rolls back if any regresses.",
      },
      {
        title: "Continuation over novelty",
        detail:
          "Adopting the existing marketing-site system trades visual freshness for recognition. That's the point: Jakob's Law beats a new design language at the sign-in, where customers are most risk-averse. The redesign removes seams; it doesn't repaint the house.",
      },
      {
        title: "Reversibility has a price",
        detail:
          "Keeping the legacy Java endpoint live through the phased rollout doubles the operational surface for a month. The cost of never showing a white screen — accepted, scheduled, and ended the day the 30-day checklist goes green.",
      },
    ],
    quote: {
      text: "The front door of a bank is its login page. We rebuilt it so customers would never knock and walk away.",
      name: "Product Design Team",
      role: "UX Audit & Redesign",
    },
    liveUrl: {
      href: "https://vaulted-function.vercel.app/",
      label: "View the live build",
    },
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string): CaseStudy | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): CaseStudy {
  const idx = projects.findIndex((p) => p.slug === slug);
  return projects[(idx + 1) % projects.length];
}

export const projectIndustries = ["All", ...Array.from(new Set(projects.map((p) => p.industry)))];
