export const CLUSTER_01_COURSE = {
  slug: 'build-ship-portfolio',
  badge: 'BRAINCELLS // CLUSTER 01',
  headline: 'Stop watching tutorials. Ship a live portfolio in under a day.',
  tagline: 'Different teams. Different tasks. Same office.',
  subheadline:
    'Different teams. Different tasks. Same office. Build a clean React + Tailwind portfolio structured like a real studio—and put it live on the internet today.',
  duration: '1 hr 30 min',
  officeMap: [
    {
      path: 'src/data/',
      type: 'folder',
      team: 'Records Dept.',
      role: 'Holds every editable string, project card, and link so you never hunt through JSX to update a title.',
    },
    {
      path: 'src/data/profile.js',
      type: 'file',
      team: 'Records Dept.',
      role: 'Single source of truth for your name, role, bio, social URLs, and shipped projects array.',
    },
    {
      path: 'src/components/',
      type: 'folder',
      team: 'Design Dept.',
      role: 'Focused, single-purpose UI components that only render data handed down from Records.',
    },
    {
      path: 'src/components/Hero.jsx',
      type: 'file',
      team: 'Design — Front Desk',
      role: 'Displays your name, one-line positioning statement, and primary contact/GitHub actions.',
    },
    {
      path: 'src/components/ProjectCard.jsx',
      type: 'file',
      team: 'Design — Showcase',
      role: 'Reusable card layout displaying title, problem solved, tech tags, live link, and repo link.',
    },
    {
      path: 'src/components/Footer.jsx',
      type: 'file',
      team: 'Design — Sign-Off',
      role: 'Clean closing strip with direct email, GitHub, LinkedIn, and current year.',
    },
    {
      path: 'src/App.jsx',
      type: 'file',
      team: 'Floor Manager',
      role: 'Wires Records data into Design components inside one responsive layout shell.',
    },
    {
      path: 'src/index.css',
      type: 'file',
      team: 'Brand Standards',
      role: 'Tailwind v4 import, font rules, base dark/light canvas colors, and crisp border defaults.',
    },
  ],
  modules: [
    {
      slug: '01-reception',
      number: '01',
      department: 'Reception',
      title: 'Setup & Quick Win',
      summary:
        'Scaffold a clean Vite + React project, wire Tailwind CSS v4, and confirm your first live reload in minutes.',
      steps: [
        'Create a new React + Vite app in a dedicated folder using npm.',
        'Install Tailwind CSS v4 and its official Vite plugin (`@tailwindcss/vite`).',
        'Register the `tailwindcss()` plugin inside `vite.config.js` and replace `src/index.css` with `@import "tailwindcss";`.',
        'Start the dev server and confirm your heading renders before writing any layout code.',
      ],
      codeBlocks: [
        {
          filename: 'terminal',
          language: 'bash',
          code: `npm create vite@latest my-portfolio -- --template react
cd my-portfolio
npm install
npm install tailwindcss @tailwindcss/vite`,
        },
        {
          filename: 'vite.config.js',
          language: 'js',
          code: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});`,
        },
        {
          filename: 'src/index.css',
          language: 'css',
          code: `@import "tailwindcss";

@layer base {
  html {
    background-color: #09090b;
    color: #fafafa;
    font-family: system-ui, -apple-system, sans-serif;
  }
}`,
        },
      ],
      trap: {
        title: 'Common Trap: Mixing Tailwind v3 config tutorials with v4',
        explanation:
          'Tailwind v4 removes `npx tailwindcss init` and `@tailwind base/components/utilities` directives. If you follow an older v3 guide, Vite throws missing-plugin errors or silently outputs zero utility classes. Stick to `@tailwindcss/vite` + `@import "tailwindcss";`.',
      },
      checkpoints: [
        { id: 'scaffolded', label: 'Created Vite + React project and installed dependencies' },
        { id: 'plugin-wired', label: 'Added tailwindcss() plugin to vite.config.js' },
        { id: 'css-imported', label: 'Replaced src/index.css with @import "tailwindcss";' },
        { id: 'dev-running', label: 'Verified styled heading renders at localhost:5173' },
      ],
    },
    {
      slug: '02-records',
      number: '02',
      department: 'Records',
      title: 'Data Layer (src/data/profile.js)',
      summary:
        'Separate what your portfolio says from how it looks by storing every link, bio, and project inside one clean module.',
      steps: [
        'Create the `src/data/` folder and add `profile.js` as your single source of truth.',
        'Keep your positioning headline to one sharp sentence stating what you build.',
        'Add 2 to 4 real projects—each with a short description, stack tags, and real URLs (live demo or GitHub repo).',
        'Verify every URL starts with `https://` so links never resolve as broken relative paths.',
      ],
      codeBlocks: [
        {
          filename: 'src/data/profile.js',
          language: 'js',
          code: `export const PROFILE = {
  name: 'Your Name',
  role: 'Frontend & Full-Stack Developer',
  location: 'Remote / India',
  headline: 'I build fast, dependable web products from database to UI.',
  email: 'you@example.com',
  github: 'https://github.com/your-handle',
  linkedin: 'https://linkedin.com/in/your-handle',
};

export const PROJECTS = [
  {
    id: 'project-one',
    title: 'Project Title',
    summary: 'One clear sentence describing the problem solved and how it works.',
    stack: ['React', 'Tailwind CSS', 'Supabase'],
    liveUrl: 'https://your-project.pages.dev',
    repoUrl: 'https://github.com/your-handle/project-one',
  },
];`,
        },
      ],
      trap: {
        title: 'Common Trap: Hardcoding copy directly inside JSX components',
        explanation:
          'When names, links, and project descriptions are buried inside nested `<div>` elements, updating one repo link or adding a new build becomes tedious and error-prone. Keeping everything inside `src/data/profile.js` lets you refresh your entire site in 30 seconds without touching UI code.',
      },
      checkpoints: [
        { id: 'data-file-created', label: 'Created src/data/profile.js with PROFILE and PROJECTS' },
        { id: 'real-bio', label: 'Replaced placeholder name, role, and one-line headline' },
        { id: 'real-projects', label: 'Added real shipped or in-progress projects with valid https:// URLs' },
      ],
    },
    {
      slug: '03-design',
      number: '03',
      department: 'Design',
      title: 'UI Teams (Hero, ProjectCard, Footer)',
      summary:
        'Build three small, readable components that read straight from `profile.js` with crisp borders, generous spacing, and mobile-first grids.',
      steps: [
        'Create `Hero.jsx` to render your name, role eyebrow, sharp headline, and two primary actions.',
        'Create `ProjectCard.jsx` as a reusable card with clean `1px` borders, tech pills, and Live/Source links.',
        'Create `Footer.jsx` with direct contact links and copyright year.',
        'Assemble all three inside `src/App.jsx` using a responsive `max-w-4xl` container and `grid-cols-1 md:grid-cols-2`.',
      ],
      codeBlocks: [
        {
          filename: 'src/components/Hero.jsx',
          language: 'jsx',
          code: `export function Hero({ profile }) {
  return (
    <header className="border-b border-zinc-800 py-20">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
        {profile.role} · {profile.location}
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        {profile.name}
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-400">
        {profile.headline}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={\`mailto:\${profile.email}\`}
          className="rounded-md bg-white px-5 py-2.5 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
        >
          Email me
        </a>
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:border-zinc-500"
        >
          GitHub
        </a>
      </div>
    </header>
  );
}`,
        },
        {
          filename: 'src/components/ProjectCard.jsx',
          language: 'jsx',
          code: `export function ProjectCard({ project }) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 transition-colors hover:border-zinc-600">
      <div>
        <h3 className="text-lg font-semibold text-white">{project.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">{project.summary}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-mono text-[11px] text-zinc-400"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center gap-4 border-t border-zinc-800 pt-4 text-xs font-medium">
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:underline">
            Live ↗
          </a>
        )}
        {project.repoUrl && (
          <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-white">
            Source ↗
          </a>
        )}
      </div>
    </article>
  );
}`,
        },
        {
          filename: 'src/components/Footer.jsx',
          language: 'jsx',
          code: `export function Footer({ profile }) {
  return (
    <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 py-8 text-xs text-zinc-500">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <div className="flex gap-5">
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-white">GitHub</a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">LinkedIn</a>
        <a href={\`mailto:\${profile.email}\`} className="hover:text-white">Email</a>
      </div>
    </footer>
  );
}`,
        },
        {
          filename: 'src/App.jsx',
          language: 'jsx',
          code: `import { PROFILE, PROJECTS } from './data/profile';
import { Hero } from './components/Hero';
import { ProjectCard } from './components/ProjectCard';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-5 sm:px-8">
      <Hero profile={PROFILE} />
      <section className="py-16">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
          Selected Work
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
      <Footer profile={PROFILE} />
    </main>
  );
}`,
        },
      ],
      trap: {
        title: 'Common Trap: Desktop-only fixed widths & missing rel="noopener noreferrer"',
        explanation:
          'Avoid fixed classes like `w-[900px]` or side-by-side grids without `grid-cols-1 md:grid-cols-2`, which break mobile screens instantly. Always include `rel="noopener noreferrer"` on external `target="_blank"` links.',
      },
      checkpoints: [
        { id: 'hero-done', label: 'Built Hero.jsx wired to PROFILE' },
        { id: 'card-done', label: 'Built reusable ProjectCard.jsx wired to PROJECTS' },
        { id: 'footer-done', label: 'Built Footer.jsx and wired App.jsx cleanly' },
        { id: 'mobile-checked', label: 'Tested responsive layout at ~375px width with zero horizontal scroll' },
      ],
    },
    {
      slug: '04-shipping',
      number: '04',
      department: 'Shipping',
      title: 'Go Live (Cloudflare Pages / Vercel)',
      summary:
        'Run a real production build, push to GitHub, connect Cloudflare Pages or Vercel, and claim a live HTTPS URL.',
      steps: [
        'Update `<title>` in `index.html` and add a clean favicon inside `public/`.',
        'Run `npm run build` locally to confirm zero syntax or bundling errors before pushing.',
        'Initialize Git, commit your files, and push to a new public GitHub repository.',
        'Connect the repo to Cloudflare Pages (`npm run build`, output `dist`) or Vercel (auto-detected Vite) and verify the live HTTPS URL.',
      ],
      codeBlocks: [
        {
          filename: 'terminal',
          language: 'bash',
          code: `npm run build
git init
git add .
git commit -m "feat: initial portfolio build"
git branch -M main
git remote add origin https://github.com/your-handle/my-portfolio.git
git push -u origin main`,
        },
        {
          filename: 'index.html',
          language: 'html',
          code: `<title>Your Name — Developer Portfolio</title>
<meta
  name="description"
  content="Selected projects and engineering work by Your Name."
/>`,
        },
      ],
      trap: {
        title: 'Common Trap: Empty build command or wrong output directory',
        explanation:
          'If Cloudflare Pages serves raw source files or shows a blank screen, check your build settings: Build command must be `npm run build` and Build output directory must be `dist` (not `build` or `/`).',
      },
      checkpoints: [
        { id: 'title-updated', label: 'Updated index.html tab title and favicon' },
        { id: 'build-passed', label: 'Local npm run build succeeded cleanly' },
        { id: 'pushed-github', label: 'Pushed repository to GitHub main branch' },
        { id: 'deployed-live', label: 'Verified live HTTPS URL on Cloudflare Pages or Vercel' },
      ],
    },
  ],
  finale: {
    readmeTemplate: `# Your Name — Developer Portfolio

Live site: https://your-portfolio.pages.dev

Structured with a clean separation between data (\`src/data/profile.js\`) and UI (\`src/components/\`) using React, Vite, and Tailwind CSS v4.

## Local Development
\`\`\`bash
npm install
npm run dev
\`\`\`

## Production Build
\`\`\`bash
npm run build
\`\`\`

## Structure
- \`src/data/profile.js\` — Editable profile, links, and project entries
- \`src/components/Hero.jsx\` — Positioning header and primary links
- \`src/components/ProjectCard.jsx\` — Reusable project card layout
- \`src/components/Footer.jsx\` — Contact and closing strip
`,
    qaChecklist: [
      { id: 'qa-mobile', label: 'Checked layout on mobile width (no clipped text or horizontal scroll)' },
      { id: 'qa-links', label: 'Clicked every project, GitHub, LinkedIn, and email link' },
      { id: 'qa-title', label: 'Browser tab title shows your real name (not "Vite + React")' },
      { id: 'qa-favicon', label: 'Custom favicon loads cleanly in the browser tab' },
    ],
  },
};
