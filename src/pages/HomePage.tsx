import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronRight, ExternalLink, ShieldCheck } from 'lucide-react';
import CursorGrid from '@/components/reactbits/CursorGrid';
import BlurText from '@/components/reactbits/BlurText';
import RotatingText from '@/components/reactbits/RotatingText';
import Magnet from '@/components/reactbits/Magnet';
import PixelCard from '@/components/reactbits/PixelCard';
import ScrollVelocity from '@/components/reactbits/ScrollVelocity';
import TextType from '@/components/reactbits/TextType';
import LatticeLoader from '@/components/reactbits/LatticeLoader';
import AgentGate from '@/components/reactbits/AgentGate';
import SourceStack from '@/components/reactbits/SourceStack';
import PeekRating from '@/components/reactbits/PeekRating';
import MetaBalls from '@/components/reactbits/MetaBalls';
import LogoLoop, { type LogoItem } from '@/components/reactbits/LogoLoop';
import { CareersSplitSection } from '@/components/CareersSplitSection';
import { ContainerScroll } from '@/components/ui/container-scroll-animation';
import { useIsDark } from '@/components/ui/theme-toggle';
import { TeamRevealGrid } from '@/components/vengeance/team-reveal-grid';
import { ReactLogo } from '@/components/vengeance/react-logo';
import { TypescriptLogo } from '@/components/vengeance/typescript-logo';
import { TailwindLogo } from '@/components/vengeance/tailwind-logo';
import { SupabaseLogo } from '@/components/vengeance/supabase-logo';
import { GithubLogo } from '@/components/vengeance/github-logo';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import { CLIANCE_PREVIEW_CATEGORIES, TEAM_ROSTER } from '@/content/siteData';
import { useApp } from '@/contexts/AppContext';
import { CLIANCE_LIVE_URL, GITHUB_ORG_URL } from '@/lib/supabase';

const STACK_LOGOS: LogoItem[] = [
  {
    node: (
      <span className="flex items-center gap-2 font-display text-sm font-semibold">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M18.2 17H6.6a3.6 3.6 0 0 1-.4-7.18A5.2 5.2 0 0 1 16 8.9a3.5 3.5 0 0 1 2.2 8.1Z" fill="currentColor" />
        </svg>
        Cloudflare
      </span>
    ),
    title: 'Cloudflare',
    href: 'https://www.cloudflare.com',
    hoverColor: '#F38020',
  },
  {
    node: (
      <span className="flex items-center gap-2 font-display text-sm font-semibold">
        <SupabaseLogo size={18} /> Supabase
      </span>
    ),
    title: 'Supabase',
    href: 'https://supabase.com',
    hoverColor: '#059669',
  },
  {
    node: (
      <span className="flex items-center gap-2 font-display text-sm font-semibold">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2.5 14.4 5a6.8 6.8 0 1 1-9.6 9.6L3 12.8l1.6-1.6 1.8 1.8a4.5 4.5 0 1 0 6.4-6.4L10.4 4.1 12 2.5Z" fill="currentColor" />
          <circle cx="15.8" cy="7.2" r="1.4" fill="currentColor" />
        </svg>
        PyTorch
      </span>
    ),
    title: 'PyTorch',
    href: 'https://pytorch.org',
    hoverColor: '#EE4C2C',
  },
  {
    node: (
      <span className="flex items-center gap-2 font-display text-sm font-semibold">
        <ReactLogo size={18} /> React
      </span>
    ),
    title: 'React',
    href: 'https://react.dev',
    hoverColor: '#087EA4',
  },
  {
    node: (
      <span className="flex items-center gap-2 font-display text-sm font-semibold">
        <TypescriptLogo size={18} /> TypeScript
      </span>
    ),
    title: 'TypeScript',
    href: 'https://www.typescriptlang.org',
    hoverColor: '#3178C6',
  },
  {
    node: (
      <span className="flex items-center gap-2 font-display text-sm font-semibold">
        <TailwindLogo size={18} /> Tailwind CSS
      </span>
    ),
    title: 'Tailwind CSS',
    href: 'https://tailwindcss.com',
    hoverColor: '#0284C7',
  },
  {
    node: (
      <span className="flex items-center gap-2 font-display text-sm font-semibold">
        <GithubLogo size={18} /> GitHub
      </span>
    ),
    title: 'GitHub',
    href: GITHUB_ORG_URL,
    hoverColor: '#09090B',
  },
];

export function HomePage() {
  const { reducedMotion } = useApp();
  const isDark = useIsDark();
  const [cat, setCat] = useState<'Editors' | 'Web Devs' | 'UI/UX'>('Web Devs');
  const sample = CLIANCE_PREVIEW_CATEGORIES.find((c) => c.category === cat) ?? CLIANCE_PREVIEW_CATEGORIES[0];

  return (
    <div className="bg-white">
      {/* 1. HERO — Single dominant message, crisp hierarchy & generous whitespace */}
      <CursorGrid lightMode={!isDark} color="#2563EB" gridColor={isDark ? '#27272A' : '#E4E4E7'} cellSize={48} radius={190} clickPulse spotlight={0.22}>
        <section className="mx-auto flex min-h-[80vh] max-w-6xl flex-col items-center justify-center px-4 py-28 text-center sm:px-6 md:py-36">
          <p className="bc-eyebrow">
            BrainCells Platform
          </p>

          <div className="mt-5 flex justify-center">
            <BlurText
              as="h1"
              trigger="load"
              text="Software platforms and language models, engineered together."
              animateBy="words"
              delay={28}
              stepDuration={0.28}
              blur={4}
              distance={16}
              className="max-w-4xl justify-center text-center font-display text-[clamp(2.4rem,5.8vw,4.75rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#09090B]"
            />
          </div>

          <p className="mt-6 max-w-[48ch] text-[18px] leading-[1.5] text-[#52525B] sm:text-[19px]">
            Four focused products. One central BrainCells ID.
          </p>

          <div className="mt-5 flex h-8 items-center justify-center font-mono text-xs text-[#52525B]">
            <RotatingText
              texts={[
                'Kestrel-126M · Custom PyTorch SLM',
                'Cliance · Freelance Marketplace',
                'Nexora · Multi-Modal RAG Assistant',
                'Owl · Operational Web App',
              ]}
              animatePresenceMode="wait"
              rotationInterval={2800}
              staggerDuration={0.012}
              mainClassName="inline-flex h-8 min-w-0 max-w-full sm:min-w-[260px] items-center justify-center overflow-hidden whitespace-nowrap rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-4 text-[#18181B]"
            />
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <Magnet padding={36} magnetStrength={2.8}>
              <motion.div whileTap={{ scale: 0.97 }} transition={APPLE_SPRING}>
                <a
                  href="#ecosystem"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-[#09090B] px-7 text-sm font-medium text-white transition-colors hover:bg-[#18181B]"
                >
                  Explore products
                </a>
              </motion.div>
            </Magnet>
            <Link
              to="/contact"
              className="bc-link-arrow inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:underline"
            >
              Contact <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </CursorGrid>

      {/* 2. INFRASTRUCTURE STRIP (Full-bleed Official React Bits LogoLoop) */}
      <div className="w-full overflow-hidden border-y border-[#E4E4E7] bg-[#FAFAFA] py-7">
        <p className="mb-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717A]">
          Infrastructure Stack
        </p>
        <div className="w-full text-[#18181B]">
          <LogoLoop
            logos={STACK_LOGOS}
            speed={reducedMotion ? 0 : 62}
            direction="left"
            logoHeight={20}
            gap={64}
            pauseOnHover
            hoverSpeed={0}
            scaleOnHover
            fadeOut
            fadeOutWidth={0.12}
            muted={0.8}
            draggable={!reducedMotion}
            scrollBoost={reducedMotion ? 0 : 0.45}
            ariaLabel="BrainCells infrastructure stack"
          />
        </div>
      </div>

      {/* 3. PRODUCT SHOWCASE BENTO — Inside 3D ContainerScroll Animation */}
      <section id="ecosystem" className="mx-auto max-w-[1440px] px-2 py-12 sm:px-6 md:py-16">
        <ContainerScroll
          titleComponent={
            <div className="mb-4 text-center">
              <p className="bc-eyebrow">Ecosystem</p>
              <h2 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#09090B]">
                Built under one roof.
              </h2>
            </div>
          }
        >
          <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
            {/* Card 1: Kestrel-126M */}
            <PixelCard theme={isDark ? 'dark' : 'light'} colors="#2563eb,#60a5fa,#bfdbfe" gap={8} speed={24} radius={24} spotlight={0.2} className="w-full min-w-0">
              <div className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="bc-eyebrow !text-[#2563EB]">SLM · ~126M</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
                    Kestrel-126M.
                  </h3>
                  <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-[#52525B]">
                    Decoder-only Transformer built from scratch in PyTorch with 18 layers, GQA (12Q / 4KV), 1,024 context, and a 16,384-token BPE tokenizer.
                  </p>
                  <Link to="/products/kestrel" className="bc-link-arrow mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:underline">
                    Explore Kestrel-126M <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="mt-5 min-w-0 space-y-3 overflow-hidden rounded-[14px] border border-[#E4E4E7] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">CLI Preview</span>
                    <LatticeLoader label="Evaluations in progress" showTimer={false} color="#2563EB" cellSize={4} gap={2} />
                  </div>
                  <div className="overflow-x-auto rounded-[10px] border border-[#27272A] bg-[#09090B] p-3.5 font-mono text-xs text-white">
                    <TextType
                      text={[
                        'kestrel info --layers 18 --d-model 768 --gqa 12:4',
                        'kestrel tokenizer --vocab 16384 --type bpe',
                      ]}
                      prefix="$ "
                      prefixColor="#2563EB"
                      cursorStyle="bar"
                      cursorColor="#2563EB"
                      deleteMode="select"
                    />
                  </div>
                  <AgentGate
                    title="Approve Inference Scope"
                    description="Preview scoped permissions for /v1/kestrel/complete."
                    icon={
                      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#2563EB]/10 text-[#2563EB]">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                    }
                    surfaceColor={isDark ? '#18181B' : '#FAFAFA'}
                    color={isDark ? '#FAFAFA' : '#09090B'}
                    folderColor="#2563EB"
                    className="w-full max-w-full"
                    style={{ boxShadow: 'none' }}
                  />
                </div>
              </div>
            </PixelCard>

            {/* Card 2: Cliance */}
            <PixelCard theme={isDark ? 'dark' : 'light'} colors="#6366f1,#818cf8,#c7d2fe" gap={8} speed={24} radius={24} spotlight={0.2} className="w-full min-w-0">
              <div className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="bc-eyebrow !text-[#6366F1]">Marketplace</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
                    Cliance.
                  </h3>
                  <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-[#52525B]">
                    Star-ranked freelancing marketplace with category filters for editors, web developers, and UI/UX designers.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-5">
                    <Link to="/products/cliance" className="bc-link-arrow inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:underline">
                      Explore Cliance <ChevronRight className="h-4 w-4" />
                    </Link>
                    <a href={CLIANCE_LIVE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B]">
                      Open live app <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                <div className="mt-5 min-w-0 space-y-3 rounded-[14px] border border-[#E4E4E7] bg-white p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(['Editors', 'Web Devs', 'UI/UX'] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCat(c)}
                        className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          cat === c ? 'text-white' : 'border border-[#E4E4E7] text-[#71717A] hover:text-[#09090B]'
                        }`}
                      >
                        {cat === c && (
                          <motion.span
                            layoutId="apple-cliance-pill"
                            transition={APPLE_SPRING}
                            className="absolute inset-0 rounded-full bg-[#6366F1]"
                          />
                        )}
                        <span className="relative z-10">{c}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-[#09090B]">{sample.name}</p>
                      <p className="text-xs text-[#52525B]">{sample.role}</p>
                    </div>
                    <PeekRating defaultValue={0} activeColor="#D97706" size={20} />
                  </div>
                </div>
              </div>
            </PixelCard>

            {/* Card 3: Nexora */}
            <PixelCard theme={isDark ? 'dark' : 'light'} colors="#0d9488,#2dd4bf,#99f6e4" gap={8} speed={24} radius={24} spotlight={0.2} className="w-full min-w-0">
              <div className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="bc-eyebrow !text-[#0D9488]">RAG · FastAPI</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">Nexora.</h3>
                  <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-[#52525B]">
                    Upload PDFs and query text, diagrams, charts, and tables with hybrid FAISS + BM25 search and Groq LLM inference.
                  </p>
                  <Link to="/products/nexora" className="bc-link-arrow mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:underline">
                    Explore Nexora <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="mt-5 flex min-h-[168px] items-center justify-center rounded-[14px] border border-[#E4E4E7] bg-white p-4">
                  <SourceStack
                    label="pipeline"
                    width={360}
                    surfaceColor={isDark ? '#18181B' : '#FAFAFA'}
                    color={isDark ? '#FAFAFA' : '#09090B'}
                    sources={[
                      { publisher: 'Ingestion', title: 'LlamaParse & Gemini 2.5 Flash', href: '/products/nexora', excerpt: 'Extracts text plus spatial descriptions of diagrams, charts, and tables.', color: '#0D9488' },
                      { publisher: 'Retrieval', title: 'FAISS + BM25 · Groq LLM', href: '/products/nexora', excerpt: '50/50 hybrid search (all-MiniLM-L6-v2) → openai/gpt-oss-20b.', color: '#2563EB' },
                    ]}
                  />
                </div>
              </div>
            </PixelCard>

            {/* Card 4: Owl */}
            <PixelCard theme={isDark ? 'dark' : 'light'} colors="#d97706,#fbbf24,#fde68a" gap={8} speed={24} radius={24} spotlight={0.2} className="w-full min-w-0">
              <div className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="bc-eyebrow !text-[#D97706]">Web App</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">Owl.</h3>
                  <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-[#52525B]">
                    Focused daily workspace powered by BrainCells ID and keyboard navigation.
                  </p>
                  <Link to="/products/owl" className="bc-link-arrow mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:underline">
                    Explore Owl <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="mt-5 flex min-h-[168px] flex-col justify-center space-y-2.5 rounded-[14px] border border-[#E4E4E7] bg-white p-4">
                  {['Single-session BrainCells ID SSO', 'Keyboard-first ⌘K command workflow', 'Shared unified preferences'].map((line) => (
                    <div key={line} className="flex items-center justify-between rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 text-xs font-medium text-[#09090B]">
                      <span>{line}</span>
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                    </div>
                  ))}
                </div>
              </div>
            </PixelCard>
          </div>
        </ContainerScroll>
      </section>

      {/* 4. ANIMATED "NEED A JOB?" CAREERS SPLIT-REVEAL (#FAFAFA alternating band) */}
      <CareersSplitSection />

      {/* 5. BUILT BY BRAINCELLS (No redundant double horizontal padding!) */}
      <div className="bg-white py-14 sm:py-20">
        <TeamRevealGrid
          eyebrow="ORGANIZATION"
          title="Built by BrainCells"
          description="The leadership team behind Cliance, Kestrel-126M, Nexora, and Owl."
          members={TEAM_ROSTER}
        />
      </div>

      {/* 6. KINETIC TYPOGRAPHIC BREAK (Single marquee on /) */}
      <div className="overflow-hidden border-y border-[#E4E4E7] bg-[#FAFAFA] py-8">
        <ScrollVelocity
          texts={[
            'CLIANCE · KESTREL-126M · NEXORA · OWL ·',
            'BUILT FROM SCRATCH · OWNED END-TO-END ·',
          ]}
          velocity={42}
          className="font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B] sm:text-5xl"
        />
      </div>

      {/* 7. CLEAN 1-LINE PRICING TEASER WITH QUIET TOPOGRAPHIC METABALLS */}
      <section className="relative overflow-hidden bg-white py-28 sm:px-6 md:py-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
        >
          <MetaBalls
            variant="contour"
            motion="drift"
            color={isDark ? '#3F3F46' : '#D4D4D8'}
            cursorBallColor="#2563EB"
            speed={0.18}
            animationSize={34}
            ballCount={9}
            clumpFactor={1.15}
            cursorBallSize={2.6}
            rings={4}
            lineWidth={1.1}
            gooeyness={0.55}
            stickiness={0.4}
            enableTransparency
            enableMouseInteraction
            clickBurst={false}
            paused={reducedMotion}
          />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
          <p className="bc-eyebrow">Pricing</p>
          <h2 className="mt-3 font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#09090B]">
            Start free. Pro is ₹399/mo billed annually.
          </h2>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
            <Link to="/pricing" className="rounded-full bg-[#09090B] px-7 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#18181B]">
              View pricing
            </Link>
            <Link to="/contact" className="bc-link-arrow inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:underline">
              Contact sales <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
