import { CLIANCE_LIVE_URL, GITHUB_ORG_URL } from '@/lib/supabase';

export type ProductSlug = 'cliance' | 'kestrel' | 'nexora' | 'owl';

export const PRODUCTS = [
  {
    slug: 'cliance' as ProductSlug,
    name: 'Cliance',
    eyebrow: 'MARKETPLACE',
    stage: 'Live Preview',
    tagline: 'Star-ranked freelancing marketplace built for signal over noise.',
    description: 'Category-filtered marketplace for editors, web developers, and UI/UX designers with transparent star-based ranking workflows.',
    signature: '#6366F1',
    pixelColors: '#6366f1,#818cf8,#c7d2fe',
    liveUrl: CLIANCE_LIVE_URL,
    repoUrl: GITHUB_ORG_URL,
    metrics: [
      { label: 'Categories', value: 'Editors · Devs · UI/UX' },
      { label: 'Stage', value: 'Live Preview' },
    ],
    highlights: [
      'Category filters for Editors, Web Developers, and UI/UX Designers',
      'Star-based ranking workflow with BrainCells Plus/Pro verification badges',
      'Portable BrainCells ID @handle profile cards',
    ],
  },
  {
    slug: 'kestrel' as ProductSlug,
    name: 'Kestrel-126M',
    eyebrow: 'SLM · ~126M',
    stage: 'In Development',
    tagline: 'Custom Transformer small language model trained from scratch in PyTorch.',
    description: 'Decoder-only architecture with 18 layers, d_model = 768, grouped-query attention (12Q / 4KV), 1,024 context window, and a 16,384-token BPE tokenizer.',
    signature: '#2563EB',
    pixelColors: '#2563eb,#60a5fa,#bfdbfe',
    repoUrl: GITHUB_ORG_URL,
    metrics: [
      { label: 'Parameters', value: '~126M' },
      { label: 'Context', value: '1,024 tokens' },
    ],
    highlights: [
      '18 Transformer layers, d_model = 768, 12 attention heads / 4 KV heads (GQA)',
      'RMSNorm, RoPE positional embeddings, SwiGLU MLP, 16,384-token BPE tokenizer',
      'Built from scratch in PyTorch — evaluations in progress',
    ],
  },
  {
    slug: 'nexora' as ProductSlug,
    name: 'Nexora',
    eyebrow: 'RAG · FASTAPI',
    stage: 'In Development',
    tagline: 'AI-powered multi-modal research & PDF document analysis assistant.',
    description: 'Upload research papers, reports, and PDFs to query text, diagrams, charts, and tables via hybrid FAISS + BM25 retrieval, Gemini 2.5 Flash vision, and Groq LLM inference.',
    signature: '#0D9488',
    pixelColors: '#0d9488,#2dd4bf,#99f6e4',
    metrics: [
      { label: 'Retrieval', value: 'FAISS + BM25 (50/50)' },
      { label: 'Backend', value: 'FastAPI · LangChain' },
    ],
    highlights: [
      'Multi-modal PDF ingestion via LlamaParse, PyMuPDF, and Gemini 2.5 Flash vision for diagrams, charts, and tables',
      'Hybrid 50/50 retrieval combining FAISS (all-MiniLM-L6-v2) and BM25 over 1,200-char chunks (400 overlap)',
      'FastAPI backend with Groq LLM (openai/gpt-oss-20b), 5-turn chat memory, and 1-hour auto-cleanup',
    ],
  },
  {
    slug: 'owl' as ProductSlug,
    name: 'Owl',
    eyebrow: 'WEB APP',
    stage: 'In Development',
    tagline: 'Focused operational web application engineered for clarity.',
    description: 'Daily workspace built on central BrainCells ID, keyboard-first workflows, and restrained visual design.',
    signature: '#D97706',
    pixelColors: '#d97706,#fbbf24,#fde68a',
    repoUrl: GITHUB_ORG_URL,
    metrics: [
      { label: 'Auth', value: 'BrainCells ID' },
      { label: 'Stage', value: 'In Development' },
    ],
    highlights: [
      'Single-session SSO powered by central BrainCells ID',
      'Keyboard-first commands aligned with the global ⌘K palette',
      'Distraction-free interface sharing unified BrainCells preferences',
    ],
  },
];

// Single source of truth for BrainCells leadership roster (used on / and /about)
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  monogram: string;
  portfolioUrl: string;
  avatarUrl?: string;
  expertise: string;
}

export const TEAM_ROSTER: TeamMember[] = [
  {
    id: 'prakhar',
    name: 'Prakhar',
    role: 'CEO & Founder',
    monogram: 'PV',
    portfolioUrl: 'https://prakharverma.pages.dev/',
    avatarUrl: '/team/prakhar.jpg',
    expertise: 'Platform architecture, Kestrel-126M training runs, and Cliance engineering.',
  },
  {
    id: 'sunny-verma',
    name: 'Sunny Verma',
    role: 'CMO',
    monogram: 'SV',
    portfolioUrl: 'https://sunnyverma-portfolio.vercel.app/',
    avatarUrl: '/team/sunny.jpg',
    expertise: 'Brand, growth, and ecosystem marketing across BrainCells.',
  },
  {
    id: 'krish-patel',
    name: 'Krish Patel',
    role: 'CFO',
    monogram: 'KP',
    portfolioUrl: 'https://krishpateldav.netlify.app/',
    avatarUrl: '/team/krish.jpg',
    expertise: 'Financial planning, operations, and sustainability.',
  },
];

// Illustrative Cliance category workflow entries — NO fake ratings, rates, or volume stats
export const CLIANCE_PREVIEW_CATEGORIES = [
  { name: 'Video Editors', handle: 'editors', category: 'Editors', role: 'Launch Films · Technical Demos · Motion Cuts', initials: 'ED', color: '#D97706' },
  { name: 'Web Developers', handle: 'web-devs', category: 'Web Devs', role: 'React · TypeScript · Supabase · Edge APIs', initials: 'WD', color: '#6366F1' },
  { name: 'UI/UX Designers', handle: 'ui-ux', category: 'UI/UX', role: 'Design Systems · Prototyping · Mobile UI', initials: 'UX', color: '#0D9488' },
];

// Verifiable Kestrel-126M Architecture Specifications ONLY
export const KESTREL_SPECS = [
  { label: 'Parameters', value: '~126M', detail: 'Decoder-only Transformer' },
  { label: 'Layers', value: '18', detail: 'Uniform stacked blocks' },
  { label: 'Hidden Dimension', value: 'd_model = 768', detail: 'Residual stream width' },
  { label: 'Attention', value: '12Q / 4KV (GQA)', detail: 'Grouped-query attention' },
  { label: 'Context Window', value: '1,024 tokens', detail: 'Rotary embeddings (RoPE)' },
  { label: 'Tokenizer', value: '16,384 BPE', detail: 'Custom trained vocabulary' },
  { label: 'Blocks', value: 'RMSNorm · SwiGLU', detail: 'Modern pre-norm design' },
  { label: 'Framework', value: 'PyTorch', detail: 'Built from scratch' },
];

export const KESTREL_HIGHLIGHT_CARDS = [
  { label: 'Parameters', value: 126, suffix: 'M', prefix: '~', note: 'Decoder-only Transformer' },
  { label: 'Layers', value: 18, suffix: '', prefix: '', note: 'Stacked Transformer blocks' },
  { label: 'Hidden Width', value: 768, suffix: '', prefix: 'd=', note: 'Model dimension' },
  { label: 'Context Window', value: 1024, suffix: '', prefix: '', note: 'Tokens · RoPE + GQA' },
];

// Verifiable Nexora Research Assistant Pipeline Specifications (from repo)
export const NEXORA_SPECS = [
  { label: 'Backend & API', value: 'FastAPI · Uvicorn', detail: '/upload-pdf, /ask, /check-session, /reset-session' },
  { label: 'PDF Parsing', value: 'LlamaParse · PyMuPDF', detail: 'Structured text and page extraction' },
  { label: 'Vision Analysis', value: 'gemini-2.5-flash', detail: 'Spatial analysis of diagrams, charts, and tables' },
  { label: 'Chunking', value: '1,200 / 400 chars', detail: 'RecursiveCharacterTextSplitter overlap' },
  { label: 'Embeddings', value: 'all-MiniLM-L6-v2', detail: 'HuggingFace Sentence Transformers' },
  { label: 'Hybrid Retrieval', value: 'FAISS + BM25 (0.5 / 0.5)', detail: 'LangChain EnsembleRetriever, top k = 6 each' },
  { label: 'LLM Inference', value: 'openai/gpt-oss-20b', detail: 'Groq via ChatGroq · temperature = 0.1' },
  { label: 'Frontend & Session', value: 'HTML/CSS/JS · Marked.js', detail: 'Dark/light theme · 1h auto-cleanup loop' },
];

export const SERVICE_STATUS = [
  { key: 'main', name: 'Main Site & BrainCells ID', state: 'Operational — Pre-launch', note: 'Live telemetry pending' },
  { key: 'cliance', name: 'Cliance Marketplace', state: 'Live Preview', note: 'cliance.onrender.com' },
  { key: 'kestrel', name: 'Kestrel-126M Inference API', state: 'In Development', note: 'Evaluations in progress' },
  { key: 'nexora', name: 'Nexora Research Assistant', state: 'In Development', note: 'FastAPI · Multi-modal RAG pipeline' },
  { key: 'owl', name: 'Owl Web App', state: 'In Development', note: 'Live telemetry pending' },
];

export const DOCS_ITEMS = [
  {
    id: 'auth',
    title: 'Quickstart & BrainCells ID',
    cmd: 'curl https://api.braincells-org.pages.dev/v1/whoami -H "Authorization: Bearer bc_live_YOUR_KEY"',
    desc: 'Every BrainCells product shares one Supabase Auth issuer and enforces plan entitlements inside Postgres RLS.',
  },
  {
    id: 'kestrel',
    title: 'Kestrel-126M Architecture Specs',
    cmd: '# ~126M params · 18 layers · d_model=768 · GQA 12Q/4KV · 1,024 ctx · 16,384 BPE',
    desc: 'Built from scratch in PyTorch with RMSNorm, RoPE positional embeddings, and SwiGLU MLP blocks. Evaluation benchmarks are in progress.',
  },
  {
    id: 'keys',
    title: 'API Keys & Storage Security',
    cmd: '# Keys are displayed once and persisted strictly as SHA-256 hex hashes.',
    desc: 'Key limits scale by tier: Free (1 key), Core (3 keys), Plus (5 keys), Pro (15 scoped keys). Usage tracking begins once your first key is created.',
  },
];
