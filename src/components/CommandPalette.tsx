import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import {
  Award,
  BookOpen,
  CreditCard,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Palette,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { COURSES } from '@/content/courses';
import { ALL_KNOWN_ROUTES, BLOG_POSTS, CHANGELOG_RELEASES } from '@/content/siteContent';
import { useApp } from '@/contexts/AppContext';

export function CommandPalette() {
  const { cmdOpen, setCmdOpen } = useApp();
  const navigate = useNavigate();
  const go = (to: string) => {
    setCmdOpen(false);
    navigate(to);
  };
  const copyToken = (hex: string) => {
    navigator.clipboard.writeText(hex).catch(() => {});
    setCmdOpen(false);
  };

  return (
    <Dialog open={cmdOpen} onOpenChange={setCmdOpen}>
      <DialogContent className="max-w-xl overflow-hidden p-0">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Jump to any product, course, lesson, blog post, release, legal policy, or brand token.
        </DialogDescription>
        <Command className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-[#71717A]">
          <div className="flex items-center border-b border-[#E4E4E7] px-3">
            <Search className="mr-2 h-4 w-4 text-[#71717A]" />
            <Command.Input
              placeholder="Jump to a route, course, lesson, post, or copy a brand color…"
              className="h-12 w-full bg-transparent text-sm focus:outline-none"
            />
          </div>
          <Command.List className="max-h-96 overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-xs text-[#71717A]">
              No matching pages.
            </Command.Empty>

            <Command.Group heading="Pages">
              {ALL_KNOWN_ROUTES.map((r) => (
                <Command.Item
                  key={r.path}
                  value={`${r.label} ${r.path} ${r.keywords}`}
                  onSelect={() => go(r.path)}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm aria-selected:bg-[#FAFAFA]"
                >
                  <span className="flex items-center gap-2.5">
                    {r.path.startsWith('/dashboard') ? (
                      <LayoutDashboard className="h-3.5 w-3.5 text-[#71717A]" />
                    ) : r.path.startsWith('/products') ? (
                      <Layers className="h-3.5 w-3.5 text-[#71717A]" />
                    ) : r.path.startsWith('/courses') ? (
                      <GraduationCap className="h-3.5 w-3.5 text-[#71717A]" />
                    ) : r.path.startsWith('/pricing') ? (
                      <CreditCard className="h-3.5 w-3.5 text-[#71717A]" />
                    ) : r.path.includes('certificate') ? (
                      <Award className="h-3.5 w-3.5 text-[#71717A]" />
                    ) : r.path.includes('security') ? (
                      <ShieldCheck className="h-3.5 w-3.5 text-[#71717A]" />
                    ) : (
                      <FileText className="h-3.5 w-3.5 text-[#71717A]" />
                    )}
                    {r.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#71717A]">{r.path}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Lessons">
              {COURSES.flatMap((c) =>
                c.lessons.map((l) => (
                  <Command.Item
                    key={`${c.slug}-${l.slug}`}
                    value={`${c.title} ${l.title}`}
                    onSelect={() => go(`/courses/${c.slug}?lesson=${l.slug}`)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs aria-selected:bg-[#FAFAFA]"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
                    <span className="truncate">{l.title}</span>
                    <span className="ml-auto font-mono text-[10px] text-[#71717A]">{c.slug}</span>
                  </Command.Item>
                ))
              )}
            </Command.Group>

            <Command.Group heading="Blog & Releases">
              {BLOG_POSTS.map((p) => (
                <Command.Item
                  key={p.id}
                  value={`blog ${p.title} ${p.category}`}
                  onSelect={() => go(`/blog#${p.id}`)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs aria-selected:bg-[#FAFAFA]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#71717A]" />
                  {p.title}
                </Command.Item>
              ))}
              {CHANGELOG_RELEASES.map((rel) => (
                <Command.Item
                  key={rel.id}
                  value={`changelog ${rel.id} ${rel.title}`}
                  onSelect={() => go('/changelog')}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs aria-selected:bg-[#FAFAFA]"
                >
                  <span>{rel.id} — {rel.title}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Copy Brand Color Token">
              {[
                ['Obsidian', '#09090B'],
                ['Signal Blue', '#2563EB'],
                ['Emerald', '#059669'],
                ['Amber', '#D97706'],
                ['Hairline Border', '#E4E4E7'],
              ].map(([name, hex]) => (
                <Command.Item
                  key={hex}
                  value={`color brand copy ${name} ${hex}`}
                  onSelect={() => copyToken(hex)}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs aria-selected:bg-[#FAFAFA]"
                >
                  <span className="flex items-center gap-2">
                    <Palette className="h-3.5 w-3.5 text-[#71717A]" />
                    Copy {name}
                  </span>
                  <span className="font-mono text-[10px] text-[#71717A]">{hex}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
