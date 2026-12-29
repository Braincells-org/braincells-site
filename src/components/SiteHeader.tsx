import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, ChevronRight, Menu, X } from 'lucide-react';
import { BrainCellsLogo } from '@/components/BrandLogo';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import { PRODUCTS } from '@/content/siteData';
import { CHANGELOG_RELEASES, CHANGELOG_SEEN_KEY, LATEST_RELEASE_ID } from '@/content/siteContent';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

const CENTER_LINKS = [
  { label: 'Products', to: '/products', hasCurtain: true },
  { label: 'Courses', to: '/courses' },
  { label: 'Research', to: '/research' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Docs', to: '/docs' },
  { label: 'Support', to: '/support' },
];

export function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, orders, userCertificates, tickets } = useApp();
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(() => {
    try {
      return localStorage.getItem(CHANGELOG_SEEN_KEY) !== LATEST_RELEASE_ID;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (location.pathname === '/changelog') {
      setHasUnread(false);
    }
  }, [location.pathname]);

  const markAllRead = () => {
    setHasUnread(false);
    try {
      localStorage.setItem(CHANGELOG_SEEN_KEY, LATEST_RELEASE_ID);
    } catch {
      // Ignore
    }
  };

  const inboxItems = [
    ...CHANGELOG_RELEASES.slice(0, 2).map((r) => ({
      id: r.id,
      title: `${r.id} — ${r.title}`,
      meta: r.date,
      to: '/changelog',
    })),
    ...(isAuthenticated
      ? [
          ...orders.slice(0, 2).map((o) => ({
            id: `ord-${o.id}`,
            title: `Order ${o.receipt} (${o.status})`,
            meta: o.plan_tier.toUpperCase(),
            to: '/dashboard/billing',
          })),
          ...userCertificates.slice(0, 2).map((c) => ({
            id: `cert-${c.certificate_code}`,
            title: `Certificate: ${c.course_title}`,
            meta: c.certificate_code,
            to: `/verify-certificate/${encodeURIComponent(c.certificate_code)}`,
          })),
          ...tickets.slice(0, 1).map((t) => ({
            id: `tck-${t.id}`,
            title: `Ticket: ${t.subject}`,
            meta: t.status,
            to: '/dashboard/support',
          })),
        ]
      : []),
  ];

  const handleExplore = () => {
    setCurtainOpen(false);
    setMobileOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById('ecosystem');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/products');
  };

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 h-12 border-b border-[#E4E4E7]/80 bg-white/80 backdrop-blur-xl saturate-150"
      onMouseLeave={() => setCurtainOpen(false)}
    >
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Left: Official Neural Brain Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <BrainCellsLogo size={22} variant="dark-badge" enableMenu />
          <span className="font-display text-sm font-semibold tracking-tight text-[#09090B]">
            BrainCells
          </span>
        </Link>

        {/* Center: Apple-slim links with layoutId active indicator */}
        <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {CENTER_LINKS.map((item) => {
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => setCurtainOpen(Boolean(item.hasCurtain))}
                onClick={() => setCurtainOpen(false)}
                className={cn(
                  'relative whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-medium transition-colors xl:px-3.5',
                  active ? 'text-[#09090B]' : 'text-[#71717A] hover:text-[#09090B]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="apple-nav-pill"
                    transition={APPLE_SPRING}
                    className="absolute inset-0 -z-10 rounded-full bg-[#FAFAFA] ring-1 ring-[#E4E4E7]"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Emerald /status dot + Contact + Log in / Account + Explore pill */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Link
            to="/status"
            title="All systems operational — Pre-launch"
            className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-2 font-mono text-[10px] text-[#71717A] transition-colors hover:bg-[#FAFAFA] hover:text-[#09090B]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
            Status
          </Link>
          <Link
            to="/contact"
            className="whitespace-nowrap text-[13px] font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
          >
            Contact
          </Link>
          <div className="relative">
            <button
              type="button"
              onClick={() => setInboxOpen((v) => !v)}
              aria-label="Notifications and updates"
              className="relative flex h-8 w-8 items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-[#FAFAFA] hover:text-[#09090B]"
            >
              <Bell className="h-3.5 w-3.5" />
              {hasUnread && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              )}
            </button>
            <AnimatePresence>
              {inboxOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  className="absolute right-0 mt-2 w-[300px] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white shadow-lg"
                >
                  <div className="flex items-center justify-between border-b border-[#E4E4E7] px-4 py-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
                      Updates
                    </span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[11px] font-medium text-[#2563EB] hover:underline"
                    >
                      Mark read
                    </button>
                  </div>
                  <ul className="max-h-72 divide-y divide-[#E4E4E7] overflow-y-auto">
                    {inboxItems.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={item.to}
                          onClick={() => {
                            setInboxOpen(false);
                            markAllRead();
                          }}
                          className="block px-4 py-3 text-xs transition-colors hover:bg-[#FAFAFA]"
                        >
                          <p className="font-medium text-[#09090B]">{item.title}</p>
                          <p className="mt-0.5 font-mono text-[10px] text-[#71717A]">{item.meta}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="whitespace-nowrap text-[13px] font-medium text-[#09090B] transition-colors hover:text-[#2563EB]"
          >
            {isAuthenticated ? 'Account' : 'Log in'}
          </Link>
          <button
            type="button"
            onClick={handleExplore}
            className="whitespace-nowrap rounded-full bg-[#09090B] px-4 py-1.5 text-xs font-medium text-white transition-transform active:scale-[0.97] hover:bg-[#18181B]"
          >
            Explore
          </button>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-lg text-[#09090B] lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Full-Width Frosted Products Curtain Menu */}
      <AnimatePresence>
        {curtainOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="hidden border-b border-[#E4E4E7] bg-white/92 backdrop-blur-2xl saturate-150 lg:block"
          >
            <div className="mx-auto grid max-w-6xl grid-cols-4 gap-6 px-6 py-8">
              {PRODUCTS.map((p) => (
                <Link
                  key={p.slug}
                  to={`/products/${p.slug}`}
                  onClick={() => setCurtainOpen(false)}
                  className="group rounded-[16px] p-4 transition-colors hover:bg-[#FAFAFA]"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.signature }} />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                      {p.eyebrow}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-base font-semibold text-[#09090B] group-hover:underline">
                    {p.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#71717A]">{p.tagline}</p>
                  <span className="mt-3 inline-flex items-center gap-0.5 text-xs font-medium text-[#2563EB]">
                    Explore <ChevronRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="border-b border-[#E4E4E7] bg-white/95 px-4 py-4 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col space-y-1">
              {[...CENTER_LINKS, { label: 'Status', to: '/status' }, { label: 'About', to: '/about' }, { label: 'Contact', to: '/contact' }].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 items-center rounded-xl px-3 text-sm font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-[#E4E4E7] pt-3">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/login'}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-xs font-medium text-[#09090B]"
                >
                  {isAuthenticated ? 'Account' : 'Log in'}
                </Link>
                <button
                  type="button"
                  onClick={handleExplore}
                  className="flex h-11 w-full items-center justify-center rounded-full bg-[#09090B] text-xs font-medium text-white"
                >
                  Explore
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
