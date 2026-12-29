export interface BlogPost {
  id: string;
  title: string;
  category: 'Research' | 'Security' | 'Payments';
  date: string;
  summary: string;
  sections: { id: string; heading: string; body: string }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'kestrel-from-scratch',
    title: 'Why We Built Kestrel-126M From Scratch',
    category: 'Research',
    date: '2026-12-29',
    summary:
      'Design choices behind 18 uniform layers, d_model = 768, grouped-query attention (12Q / 4KV), and a 16,384-token BPE tokenizer in PyTorch.',
    sections: [
      {
        id: 'budget',
        heading: 'Controlling Every Layer',
        body: 'Fine-tuning an opaque checkpoint hides tokenizer overhead and positional encoding quirks. Implementing Kestrel-126M from scratch in PyTorch keeps memory layout, initialization, and layer math explicit inside one readable codebase.',
      },
      {
        id: 'vocab',
        heading: 'Why a 16,384-Token Vocabulary',
        body: 'At d_model = 768, a 16,384 BPE embedding table consumes roughly 12.6M parameters instead of ~39M for a 50k table, leaving more of the ~126M budget inside the 18 attention and SwiGLU blocks.',
      },
      {
        id: 'evals',
        heading: 'Benchmark Discipline',
        body: 'Evaluation runs are currently in progress. BrainCells does not publish estimated or preliminary leaderboard numbers — only reproducible results once runs complete.',
      },
    ],
  },
  {
    id: 'postgres-rls-entitlements',
    title: 'Enforcing Tier Entitlements Inside Postgres RLS',
    category: 'Security',
    date: '2026-12-29',
    summary:
      'Why frontend gating is UX only, and how deny-by-default RLS plus BEFORE UPDATE triggers prevent privilege escalation.',
    sections: [
      {
        id: 'boundary',
        heading: 'Database as the Security Boundary',
        body: 'Hiding a button in React never protects data. BrainCells enables Row-Level Security on every table in public and revokes anon/public access on sensitive records like payment_orders and razorpay_webhook_events.',
      },
      {
        id: 'triggers',
        heading: 'Guarding Immutable Columns',
        body: 'A BEFORE UPDATE trigger resets plan_tier, badges, id, and created_at back to OLD values whenever a non-service-role client attempts to mutate privileged fields via the REST API.',
      },
    ],
  },
  {
    id: 'razorpay-webhooks',
    title: 'Integer Minor Units and Constant-Time Razorpay Webhooks',
    category: 'Payments',
    date: '2026-12-29',
    summary:
      'Server-side pricing in paise and cents, raw-body HMAC-SHA256 verification, and idempotent event deduplication.',
    sections: [
      {
        id: 'minor-units',
        heading: 'Never Trust Client Amounts',
        body: 'Every paid order computes subtotal, tax (from server TAX_RATE_BPS), and total exclusively from canonical server-side integer minor units (e.g. 49900 paise for ₹499).',
      },
      {
        id: 'raw-body',
        heading: 'Verify Raw Bytes Before Parsing',
        body: 'Calling req.json() and re-stringifying breaks HMAC checks. Reading await req.text() first, comparing signatures in constant time, and deduplicating x-razorpay-event-id keeps webhook handling tamper-resistant and fast.',
      },
    ],
  },
];

export function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

export interface ChangelogRelease {
  id: string;
  date: string;
  products: ('Platform' | 'Cliance' | 'Kestrel' | 'Nexora' | 'Owl')[];
  title: string;
  summary: string;
}

export const CHANGELOG_RELEASES: ChangelogRelease[] = [
  {
    id: 'v2.4.0',
    date: '2026-12-29',
    products: ['Platform'],
    title: 'Courses, Cluster 01 Workspace & Verified Certificates',
    summary:
      'Added interactive course workspace, real-signature certificate generator, public exact-match verification, self-serve Brand Kit, smart 404 matching, and Supabase-backed discovery endpoints.',
  },
  {
    id: 'v2.3.0',
    date: '2026-12-29',
    products: ['Platform'],
    title: 'BrainCells ID Auth & Email Verification',
    summary:
      'Launched Supabase Auth flows across /login, /signup, /reset-password, and /verifypage with branded HTML confirmation templates.',
  },
  {
    id: 'v2.2.0',
    date: '2026-12-28',
    products: ['Platform', 'Cliance', 'Kestrel', 'Nexora', 'Owl'],
    title: 'Production Razorpay Checkout Pipeline',
    summary:
      'Implemented /checkout, /checkout/status, deny-by-default payment tables, and 4 server-side Razorpay Edge Functions using Web Crypto HMAC verification.',
  },
  {
    id: 'v2.0.0',
    date: '2026-12-27',
    products: ['Platform', 'Cliance', 'Kestrel', 'Nexora', 'Owl'],
    title: 'Unified Quiet-Luxury Design System',
    summary:
      'Rebuilt the public showcase around React Bits and Vengeance UI components with real product specifications and zero fabricated metrics.',
  },
];

export const LATEST_RELEASE_ID = CHANGELOG_RELEASES[0].id;
export const CHANGELOG_SEEN_KEY = 'bc_changelog_seen_id';

export const SERVICE_STATUS_FULL = [
  { key: 'main', name: 'Main Site & BrainCells ID', state: 'Operational — Pre-launch', note: 'Manual status · Live telemetry pending' },
  { key: 'cliance', name: 'Cliance Marketplace', state: 'Live Preview', note: 'cliance.onrender.com' },
  { key: 'kestrel', name: 'Kestrel-126M Inference API', state: 'In Development', note: 'Evaluations in progress' },
  { key: 'nexora', name: 'Nexora Research', state: 'In Development', note: 'Manual status · Live telemetry pending' },
  { key: 'owl', name: 'Owl Web App', state: 'In Development', note: 'Manual status · Live telemetry pending' },
  { key: 'checkout', name: 'Checkout & Webhooks', state: 'Pending Live Keys', note: 'Razorpay Edge Functions deployed' },
];

export interface OfficeTeamNode {
  id: string;
  team: string;
  accent: string;
  owns: string[];
  summary: string;
  href: string;
}

export const OFFICE_TEAMS: OfficeTeamNode[] = [
  {
    id: 'models',
    team: 'Model Research',
    accent: '#2563EB',
    owns: ['Kestrel-126M', '/research', 'Tokenizer & Training'],
    summary: 'Designs and trains the ~126M-parameter decoder-only Transformer from scratch in PyTorch with RMSNorm, RoPE, SwiGLU, and GQA.',
    href: '/products/kestrel',
  },
  {
    id: 'marketplace',
    team: 'Marketplace Engineering',
    accent: '#6366F1',
    owns: ['Cliance', 'Category Ranking', 'Builder Profiles'],
    summary: 'Ships the category-filtered freelancing workflow for editors, web developers, and UI/UX designers at cliance.onrender.com.',
    href: '/products/cliance',
  },
  {
    id: 'apps',
    team: 'Product & Research Apps',
    accent: '#0D9488',
    owns: ['Nexora', 'Owl', '⌘K Workflows'],
    summary: 'Builds focused daily tools for citation-backed research synthesis and keyboard-first operations.',
    href: '/products/nexora',
  },
  {
    id: 'platform',
    team: 'Platform & Security',
    accent: '#059669',
    owns: ['BrainCells ID', 'Postgres RLS', 'Razorpay Checkout'],
    summary: 'Maintains row-level security, SHA-256 verification tokens, certificate issuance RPCs, and Cloudflare Pages delivery.',
    href: '/security',
  },
  {
    id: 'education',
    team: 'Learning Studio',
    accent: '#09090B',
    owns: ['Courses', 'Cluster 01', 'Certificates'],
    summary: 'Authors practical engineering guides and hands-on shipping tracks linked directly to verifiable BrainCells credentials.',
    href: '/courses',
  },
  {
    id: 'brand',
    team: 'Design & Growth',
    accent: '#D97706',
    owns: ['Brand Kit', 'Motion System', 'Community'],
    summary: 'Keeps typography, visual restraint, documentation clarity, and ecosystem positioning cohesive across every product.',
    href: '/brand',
  },
];

export interface CareerRole {
  title: string;
  team: 'Engineering' | 'Design' | 'Research' | 'Media';
  type: 'Full-time' | 'Part-time' | 'Collaboration';
  mode: 'Remote' | 'Async';
  stack: string;
  description: string;
}

export const CAREERS_ROLES: CareerRole[] = [
  {
    title: 'Full-Stack Engineer',
    team: 'Engineering',
    type: 'Collaboration',
    mode: 'Remote',
    stack: 'React / TypeScript / Supabase',
    description: 'Work across BrainCells ID, Cliance, and Edge Functions with Postgres RLS as the primary security boundary.',
  },
  {
    title: 'UI/UX & Motion Designer',
    team: 'Design',
    type: 'Collaboration',
    mode: 'Async',
    stack: 'Design Systems / Interfaces',
    description: 'Refine quiet-luxury layouts, accessible interaction patterns, and crisp micro-motion across all web platforms.',
  },
  {
    title: 'ML / SLM Research Collaborator',
    team: 'Research',
    type: 'Collaboration',
    mode: 'Async',
    stack: 'PyTorch / Kestrel-126M',
    description: 'Contribute to evaluation suites, tokenizer experiments, and reproducible training logs for Kestrel-126M.',
  },
  {
    title: 'Video & Product Editor',
    team: 'Media',
    type: 'Part-time',
    mode: 'Async',
    stack: 'Cliance & Brand Showcase',
    description: 'Produce short, clean product walkthroughs and technical demo cuts without hype or clutter.',
  },
];

export const KESTREL_SNIPPETS: Record<'curl' | 'js' | 'python', string> = {
  curl: `curl https://api.braincells-org.pages.dev/v1/kestrel/complete \\
  -H "Authorization: Bearer bc_live_YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"prompt":"Explain RMSNorm in one sentence.","max_tokens":64}'`,
  js: `const res = await fetch('https://api.braincells-org.pages.dev/v1/kestrel/complete', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer bc_live_YOUR_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ prompt: 'Explain RMSNorm in one sentence.', max_tokens: 64 }),
});
const data = await res.json();`,
  python: `import requests

res = requests.post(
    "https://api.braincells-org.pages.dev/v1/kestrel/complete",
    headers={"Authorization": "Bearer bc_live_YOUR_KEY"},
    json={"prompt": "Explain RMSNorm in one sentence.", "max_tokens": 64},
    timeout=30,
)
print(res.json())`,
};

export const KESTREL_SAMPLE_REPLAY = {
  prompt: 'Summarize why Kestrel-126M uses a 16,384-token BPE vocabulary and GQA (12Q / 4KV).',
  output:
    'A compact 16,384-token BPE table keeps embedding parameters around ~12.6M at d_model = 768, reserving more capacity for the 18 Transformer blocks. Pairing 12 query heads with 4 shared KV heads reduces KV-cache memory during sequential decoding without altering query expressivity.',
  note: 'Sample replay — not live inference. Public inference endpoint and reproducible evaluations are in development.',
};

export const OWL_SHORTCUTS = [
  { keys: '⌘K / Ctrl+K', action: 'Open global command palette' },
  { keys: '← / →', action: 'Navigate previous / next course lesson' },
  { keys: 'Esc', action: 'Close open modal, sheet, or menu' },
  { keys: 'Tab / Shift+Tab', action: 'Move focus across interactive controls' },
];

export const ALL_KNOWN_ROUTES: { path: string; label: string; keywords: string }[] = [
  { path: '/', label: 'Home', keywords: 'home braincells landing' },
  { path: '/products', label: 'All Products', keywords: 'products ecosystem apps' },
  { path: '/products/cliance', label: 'Cliance', keywords: 'cliance marketplace freelance editors devs' },
  { path: '/products/kestrel', label: 'Kestrel-126M', keywords: 'kestrel slm transformer pytorch model' },
  { path: '/products/nexora', label: 'Nexora', keywords: 'nexora research citations papers' },
  { path: '/products/owl', label: 'Owl', keywords: 'owl workspace daily app' },
  { path: '/pricing', label: 'Pricing', keywords: 'pricing plans core plus pro enterprise' },
  { path: '/checkout', label: 'Checkout', keywords: 'checkout payment razorpay buy' },
  { path: '/courses', label: 'Courses', keywords: 'courses learn studio cluster' },
  { path: '/courses/kestrel-architecture', label: 'Inside Kestrel-126M Course', keywords: 'course kestrel rmsnorm rope gqa' },
  { path: '/courses/postgres-rls', label: 'Postgres RLS Course', keywords: 'course postgres rls security' },
  { path: '/courses/razorpay-checkout', label: 'Razorpay Checkout Course', keywords: 'course razorpay webhook hmac' },
  { path: '/courses/build-ship-portfolio', label: 'Cluster 01: Ship Portfolio', keywords: 'course portfolio cluster 01 vite react' },
  { path: '/certificates', label: 'Certificates', keywords: 'certificates generator download png pdf' },
  { path: '/verify-certificate', label: 'Verify Certificate', keywords: 'verify certificate credential id' },
  { path: '/research', label: 'Research', keywords: 'research model card bibtex specs' },
  { path: '/docs', label: 'Documentation', keywords: 'docs api quickstart llms' },
  { path: '/status', label: 'System Status', keywords: 'status uptime prelaunch' },
  { path: '/support', label: 'Support', keywords: 'support faq help ticket' },
  { path: '/security', label: 'Security', keywords: 'security disclosure rfc9116 rls' },
  { path: '/about', label: 'About', keywords: 'about team leadership office' },
  { path: '/brand', label: 'Brand Kit', keywords: 'brand logo colors tokens download zip' },
  { path: '/contact', label: 'Contact', keywords: 'contact email partnerships billing' },
  { path: '/careers', label: 'Careers', keywords: 'careers jobs roles remote' },
  { path: '/blog', label: 'Blog', keywords: 'blog engineering notes rss' },
  { path: '/changelog', label: 'Changelog', keywords: 'changelog releases whats new' },
  { path: '/legal/privacy', label: 'Privacy Policy', keywords: 'legal privacy data' },
  { path: '/legal/terms', label: 'Terms of Service', keywords: 'legal terms tos' },
  { path: '/legal/refunds', label: 'Refund Policy', keywords: 'legal refund cancellation' },
  { path: '/legal/delivery', label: 'Digital Delivery Policy', keywords: 'legal delivery digital' },
  { path: '/login', label: 'Log in', keywords: 'login signin auth' },
  { path: '/signup', label: 'Sign up', keywords: 'signup register account' },
  { path: '/dashboard', label: 'Dashboard', keywords: 'dashboard account overview' },
];

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function suggestRoutes(pathname: string, limit = 3) {
  const clean = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return ALL_KNOWN_ROUTES.filter((r) => r.path !== '/')
    .map((r) => {
      const dist = levenshtein(clean, r.path);
      const tokenOverlap = r.path
        .split('/')
        .filter(Boolean)
        .some((seg) => clean.includes(seg.slice(0, 3)));
      return { route: r, score: dist - (tokenOverlap ? 4 : 0) };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((x) => x.route);
}
