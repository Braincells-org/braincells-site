export interface CourseLesson {
  slug: string;
  title: string;
  summary: string;
  paragraphs: string[];
  keyTakeaways: string[];
  code?: {
    label: string;
    snippet: string;
    beforeLabel?: string;
    beforeSnippet?: string;
  };
  freePreview?: boolean;
  commonErrors?: { error: string; fix: string }[];
}

export interface Course {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  accent: string;
  isStudioCluster?: boolean;
  lessons: CourseLesson[];
}

export const COURSES: Course[] = [
  {
    slug: 'kestrel-architecture',
    eyebrow: 'SLM Engineering',
    title: 'Inside Kestrel-126M',
    description:
      'Walk through the architecture of our ~126M-parameter decoder-only Transformer built from scratch in PyTorch.',
    duration: '15 min',
    level: 'Intermediate',
    accent: '#2563EB',
    lessons: [
      {
        slug: 'decoder-only-overview',
        title: 'Decoder-Only Design Overview',
        freePreview: true,
        summary: 'Why Kestrel-126M uses 18 uniform Transformer blocks at d_model = 768.',
        paragraphs: [
          'Kestrel-126M is a causal, decoder-only Transformer implemented from scratch in PyTorch rather than fine-tuned from an existing checkpoint. Controlling every layer keeps memory layout, positional encoding, and tokenization transparent.',
          'The core configuration pairs 18 stacked layers with a hidden dimension (d_model) of 768 and a 1,024-token context window. Every block applies pre-normalization before attention and feed-forward projections for predictable gradient flow.',
        ],
        keyTakeaways: [
          '~126M total parameters across 18 uniform blocks.',
          'Residual stream width fixed at d_model = 768.',
          '1,024-token causal context window.',
        ],
        code: {
          label: 'kestrel_config.py',
          snippet: `KESTREL_CONFIG = {
    "n_layers": 18,
    "d_model": 768,
    "n_heads": 12,
    "n_kv_heads": 4,
    "context_length": 1024,
    "vocab_size": 16384,
}`,
        },
      },
      {
        slug: 'bpe-tokenizer',
        title: '16,384-Token BPE Tokenizer',
        summary: 'Balancing compact embedding tables against sequence efficiency.',
        paragraphs: [
          'A smaller vocabulary reduces the parameter footprint of the input embedding and language-model head matrices, reserving more of the 126M parameter budget for actual Transformer reasoning layers.',
          'Kestrel-126M uses a custom-trained 16,384-token byte-pair encoding (BPE) tokenizer. At d_model = 768, the embedding table alone occupies 16,384 × 768 ≈ 12.6M parameters instead of ~39M for a 50k vocabulary.',
        ],
        keyTakeaways: [
          '16,384 BPE vocabulary keeps embedding overhead compact.',
          'Leaves a larger share of parameters inside the 18 attention/MLP blocks.',
          'Deterministic encoding and decoding with zero hidden external dependencies.',
        ],
      },
      {
        slug: 'rmsnorm-prenorm',
        title: 'RMSNorm & Pre-Norm Stability',
        summary: 'Normalizing activations without mean-centering overhead.',
        paragraphs: [
          'Instead of classic LayerNorm (which subtracts the mean and divides by variance), Kestrel-126M uses RMSNorm inside a pre-norm residual layout. Dropping mean-centering trims compute while preserving scale stabilization.',
          'Because normalization runs on the branch inputs rather than after the residual addition, gradients travel cleanly down the identity residual stream across all 18 layers.',
        ],
        keyTakeaways: [
          'Pre-norm protects gradient flow in deep stacks.',
          'RMSNorm normalizes solely by root-mean-square magnitude.',
          'Pairs cleanly with learnable per-channel gain weights.',
        ],
        code: {
          label: 'rmsnorm.py',
          beforeLabel: 'layernorm.py (baseline)',
          beforeSnippet: `# Classic LayerNorm subtracts mean and divides by variance
class LayerNorm(nn.Module):
    def forward(self, x):
        mean = x.mean(-1, keepdim=True)
        var = x.var(-1, keepdim=True, unbiased=False)
        return (x - mean) * torch.rsqrt(var + self.eps) * self.weight + self.bias`,
          snippet: `class RMSNorm(nn.Module):
    def __init__(self, dim: int, eps: float = 1e-6):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(dim))

    def forward(self, x):
        norm = x.pow(2).mean(-1, keepdim=True)
        return x * torch.rsqrt(norm + self.eps) * self.weight`,
        },
        commonErrors: [
          {
            error: 'NaN loss in float16 training',
            fix: 'Compute norm = x.float().pow(2).mean(-1, keepdim=True) in FP32 before casting back to input dtype.',
          },
        ],
      },
      {
        slug: 'rope-and-gqa',
        title: 'RoPE & Grouped-Query Attention (12Q / 4KV)',
        summary: 'Encoding relative positions while shrinking KV-cache memory.',
        paragraphs: [
          'Rotary Position Embeddings (RoPE) rotate query and key pairs by token-position angles so dot-product attention naturally depends on relative token offset rather than absolute learned tables.',
          'Grouped-Query Attention (GQA) assigns 12 query heads to share 4 key/value heads (a 3:1 group ratio). During autoregressive decoding, this cuts KV-cache memory footprint by 3× compared to standard multi-head attention.',
        ],
        keyTakeaways: [
          'RoPE encodes relative distances directly in Q·K inner products.',
          '12 query heads share 4 KV heads (3 query heads per KV group).',
          'Lower memory bandwidth overhead during sequential token generation.',
        ],
      },
      {
        slug: 'swiglu-mlp',
        title: 'SwiGLU Feed-Forward Blocks',
        summary: 'Gated linear units replacing standard ReLU/GELU MLPs.',
        paragraphs: [
          'Every Transformer block follows attention with a SwiGLU feed-forward network: two parallel projections where a SiLU-activated gate multiplies a linear value branch before projecting back to d_model = 768.',
          'Reproducible evaluation runs for Kestrel-126M are currently in progress; benchmarks are published only once verified runs complete.',
        ],
        keyTakeaways: [
          'SwiGLU combines SiLU gating with multiplicative feature mixing.',
          'Uses three projection matrices (gate, up, down) without bias terms.',
          'Evaluation benchmarks are withheld until reproducible runs finish.',
        ],
      },
    ],
  },
  {
    slug: 'postgres-rls',
    eyebrow: 'Security & Data',
    title: 'Multi-Tenant Entitlements with Postgres RLS',
    description:
      'Enforce plan tiers, profile ownership, and zero-trust data access directly inside PostgreSQL instead of trusting frontend checks.',
    duration: '15 min',
    level: 'Intermediate',
    accent: '#059669',
    lessons: [
      {
        slug: 'deny-by-default-rls',
        title: 'Deny-by-Default Row-Level Security',
        freePreview: true,
        summary: 'Why enabling RLS with zero policies locks down sensitive tables immediately.',
        paragraphs: [
          'In PostgreSQL, enabling Row-Level Security on a table with no permissive policies denies every SELECT, INSERT, UPDATE, and DELETE from client roles (anon and authenticated) while still allowing server-side service_role workers to operate.',
          'BrainCells uses this exact pattern on payment_orders and razorpay_webhook_events so buyers can never query or mutate another user’s payment records directly through the REST API.',
        ],
        keyTakeaways: [
          'Always enable RLS on every table in the public schema.',
          'Combine RLS with explicit REVOKE ALL FROM anon, public on private tables.',
          'Frontend hiding is UX only — Postgres RLS is the security boundary.',
        ],
        code: {
          label: 'rls_lockdown.sql',
          beforeLabel: 'open_table.sql (unsafe)',
          beforeSnippet: `-- Vulnerable: RLS disabled allows any client with anon key to read/write
create table public.payment_orders (id uuid primary key, status text);`,
          snippet: `alter table public.payment_orders enable row level security;
revoke all on table public.payment_orders from anon, authenticated, public;`,
        },
        commonErrors: [
          {
            error: 'permission denied for table',
            fix: 'Intentional for anon/authenticated on private tables — execute reads/writes exclusively via SECURITY DEFINER RPCs or service_role Edge Functions.',
          },
        ],
      },
      {
        slug: 'owner-scoped-policies',
        title: 'Owner-Scoped Read & Write Policies',
        summary: 'Binding personal data strictly to auth.uid().',
        paragraphs: [
          'For user-owned tables such as course_progress and course_notes, every operation checks auth.uid() = user_id in USING (for existing rows) and WITH CHECK (for inserted or updated rows).',
          'Using TO authenticated ensures unauthenticated visitors are rejected at the policy level without touching table rows.',
        ],
        keyTakeaways: [
          'Include both USING and WITH CHECK clauses on UPDATE policies.',
          'Scope private policies explicitly with TO authenticated.',
          'Composite primary keys (user_id, course_slug, lesson_slug) make upserts idempotent.',
        ],
      },
      {
        slug: 'prevent-privilege-escalation',
        title: 'Blocking Client Privilege Escalation',
        summary: 'Preventing users from updating plan_tier or badges via REST.',
        paragraphs: [
          'A naive UPDATE policy that checks only auth.uid() = id lets a user send a PATCH updating their own plan_tier to "pro". Column-level triggers stop this cleanly without recursive policy lookups.',
          'BrainCells attaches a BEFORE UPDATE trigger on public.profiles that resets plan_tier, badges, id, and created_at back to OLD values unless the update originates from service_role.',
        ],
        keyTakeaways: [
          'Never allow clients to mutate billing or authorization columns.',
          'Guard immutable fields inside a BEFORE UPDATE trigger.',
          'Always set search_path = public and revoke direct EXECUTE on trigger functions.',
        ],
        code: {
          label: 'guard_profile.sql',
          snippet: `create or replace function public.prevent_profile_privilege_escalation()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin')
     and coalesce(auth.role(), '') <> 'service_role' then
    new.plan_tier := old.plan_tier;
    new.badges := old.badges;
    new.id := old.id;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;`,
        },
      },
      {
        slug: 'auto-provision-users',
        title: 'Auto-Provisioning Profiles on Signup',
        summary: 'Creating profiles and preferences atomically via auth.users triggers.',
        paragraphs: [
          'Instead of hoping the browser finishes a second INSERT after signUp() (which can fail during email-confirmation flows or tab closes), attach an AFTER INSERT trigger to auth.users.',
          'Handle collisions with reserved handles or existing usernames safely inside SQL so every confirmed or unconfirmed user starts with valid default rows.',
        ],
        keyTakeaways: [
          'Server-side triggers eliminate orphaned auth users without profiles.',
          'Sanitize metadata handles and append a short UUID suffix on collision.',
          'Use ON CONFLICT (id) DO NOTHING to keep provisioning idempotent.',
        ],
      },
    ],
  },
  {
    slug: 'razorpay-checkout',
    eyebrow: 'Payments & Backend',
    title: 'Production Checkout & Webhook Verification',
    description:
      'Build tamper-resistant Razorpay Standard Checkout flows using integer minor units, constant-time HMAC checks, and idempotent webhooks.',
    duration: '15 min',
    level: 'Advanced',
    accent: '#6366F1',
    lessons: [
      {
        slug: 'server-side-minor-units',
        title: 'Server-Side Pricing in Minor Units',
        freePreview: true,
        summary: 'Never trust client amounts, and avoid floating-point math.',
        paragraphs: [
          'All currency values should be represented as integer minor units — paise for INR (₹499 = 49900) and cents for USD ($8 = 800). Floating-point rounding errors cause gateway mismatches.',
          'The browser sends only plan_tier, billing_cycle, currency, and buyer details. The Edge Function recomputes subtotal, tax (from server TAX_RATE_BPS), and total strictly from its canonical server price map.',
        ],
        keyTakeaways: [
          'Store and pass exact integers (paise / cents), never floats.',
          'Ignore any amount, tax, or total field sent from the browser.',
          'Fail closed (HTTP 500) if gateway secrets are unset.',
        ],
      },
      {
        slug: 'constant-time-signature',
        title: 'Constant-Time HMAC Signature Verification',
        summary: 'Verifying Razorpay checkout handlers against stored order IDs.',
        paragraphs: [
          'When Razorpay Checkout returns razorpay_payment_id and razorpay_signature, fetch the immutable razorpay_order_id from your own database using your internal order UUID — never trust an order ID echoed by the browser.',
          'Compute HMAC-SHA256(stored_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET) using Web Crypto and compare digests in constant time to prevent timing side-channels.',
        ],
        keyTakeaways: [
          'Look up stored_order_id server-side from Postgres.',
          'Verify HMAC-SHA256 before changing any order status.',
          'Use constant-time byte comparison on equal-length digests.',
        ],
        code: {
          label: 'verify.ts',
          beforeLabel: 'unsafe.ts (do not use)',
          beforeSnippet: `// Vulnerable: trusts client order_id and uses non-constant-time ===
const sig = sha256(\`\${req.razorpay_order_id}|\${req.razorpay_payment_id}\`);
if (sig === req.razorpay_signature) { /* mark paid */ }`,
          snippet: `const expected = await hmacSha256Hex(
  keySecret,
  \`\${order.razorpay_order_id}|\${cleanPaymentId}\`
);
if (!timingSafeEqualHex(expected, cleanSignature)) {
  return jsonResponse({ verified: false, error: 'Invalid signature' }, 400);
}`,
        },
        commonErrors: [
          {
            error: 'Invalid signature (HTTP 400)',
            fix: 'Ensure RAZORPAY_KEY_SECRET matches the exact Key ID used to create the order (Test vs Live mode), and hash stored_order_id + "|" + payment_id.',
          },
          {
            error: 'Webhook signature mismatch',
            fix: 'Read await request.text() BEFORE calling JSON.parse(). Re-stringifying alters whitespace and breaks HMAC.',
          },
        ],
      },
      {
        slug: 'raw-body-webhooks',
        title: 'Raw-Body Webhook Checks & Deduplication',
        summary: 'Verifying X-Razorpay-Signature before JSON.parse().',
        paragraphs: [
          'Payment gateways sign the exact raw byte string of the webhook body. Calling req.json() and re-stringifying alters whitespace or key ordering and breaks verification — always call await req.text() first.',
          'Persist x-razorpay-event-id as a PRIMARY KEY in razorpay_webhook_events. On unique violation (23505), immediately return 200 OK so retries never double-apply state transitions.',
        ],
        keyTakeaways: [
          'Read req.text() before JSON.parse() for signature verification.',
          'Reject invalid signatures before touching the database.',
          'Deduplicate events with x-razorpay-event-id and return 200 OK fast.',
        ],
      },
      {
        slug: 'csp-and-status-tokens',
        title: 'Strict CSP & Token-Gated Receipts',
        summary: 'Protecting unauthenticated receipt lookups without opening RLS.',
        paragraphs: [
          'To serve /checkout/status safely without exposing buyer emails or phone numbers to arbitrary UUID probing, generate a random 32-byte status_token on order creation and store only its SHA-256 hash.',
          'Pair this with explicit Content-Security-Policy headers allowing only https://checkout.razorpay.com and https://api.razorpay.com where required.',
        ],
        keyTakeaways: [
          'Store only SHA-256 hashes of bearer receipt tokens.',
          'Return minimal non-sensitive receipt fields for /checkout/status.',
          'Allowlist Razorpay script, connect, and frame origins explicitly in _headers.',
        ],
      },
    ],
  },
  {
    slug: 'build-ship-portfolio',
    eyebrow: 'BRAINCELLS // CLUSTER 01',
    title: 'Build and Ship Your Portfolio in Under a Day',
    description:
      'Different teams. Different tasks. Same office. Build a clean React + Tailwind v4 portfolio structured like a real studio and deploy it live.',
    duration: '1 hr 30 min',
    level: 'Beginner',
    accent: '#09090B',
    isStudioCluster: true,
    lessons: [
      {
        slug: '01-reception',
        title: '01. Reception — Setup & Quick Win',
        summary: 'Scaffold Vite + React, wire Tailwind CSS v4, and confirm first render.',
        paragraphs: [],
        keyTakeaways: [],
      },
      {
        slug: '02-records',
        title: '02. Records — Data Layer (src/data/profile.js)',
        summary: 'Separate editable content from layout components in one clean module.',
        paragraphs: [],
        keyTakeaways: [],
      },
      {
        slug: '03-design',
        title: '03. Design — UI Teams (Hero, ProjectCard, Footer)',
        summary: 'Assemble focused responsive components driven straight from profile.js.',
        paragraphs: [],
        keyTakeaways: [],
      },
      {
        slug: '04-shipping',
        title: '04. Shipping — Go Live (Cloudflare Pages / Vercel)',
        summary: 'Build cleanly, push to GitHub, and deploy to a live HTTPS URL.',
        paragraphs: [],
        keyTakeaways: [],
      },
    ],
  },
];

export const TOTAL_LESSONS_COUNT = COURSES.reduce((acc, c) => acc + c.lessons.length, 0);
