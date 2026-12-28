import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import {
  BookOpen,
  CreditCard,
  FileText,
  Info,
  Layers,
  LifeBuoy,
  Mail,
  Palette,
  Search,
  Shield,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useApp } from '@/contexts/AppContext';

export function CommandPalette() {
  const { cmdOpen, setCmdOpen } = useApp();
  const navigate = useNavigate();
  const go = (to: string) => {
    setCmdOpen(false);
    navigate(to);
  };

  return (
    <Dialog open={cmdOpen} onOpenChange={setCmdOpen}>
      <DialogContent className="max-w-xl overflow-hidden p-0">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search and jump to BrainCells products, pricing, docs, or legal policies.
        </DialogDescription>
        <Command className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-[#71717A]">
          <div className="flex items-center border-b border-[#E4E4E7] px-3">
            <Search className="mr-2 h-4 w-4 text-[#71717A]" />
            <Command.Input
              placeholder="Jump to a product, pricing, docs, or policy…"
              className="h-12 w-full bg-transparent text-sm focus:outline-none"
            />
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-xs text-[#71717A]">
              No matching pages.
            </Command.Empty>
            <Command.Group heading="Products">
              {[
                ['All Products', '/products'],
                ['Cliance', '/products/cliance'],
                ['Kestrel-126M', '/products/kestrel'],
                ['Nexora', '/products/nexora'],
                ['Owl', '/products/owl'],
              ].map(([label, to]) => (
                <Command.Item
                  key={to}
                  onSelect={() => go(to)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm aria-selected:bg-[#FAFAFA]"
                >
                  <Layers className="h-4 w-4 text-[#71717A]" />
                  {label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Platform">
              {[
                ['Pricing', '/pricing', CreditCard],
                ['Research', '/research', BookOpen],
                ['Docs', '/docs', FileText],
                ['System Status', '/status', Shield],
                ['Support', '/support', LifeBuoy],
                ['About', '/about', Info],
                ['Brand Kit', '/brand', Palette],
                ['Contact', '/contact', Mail],
              ].map(([label, to, Icon]: any) => (
                <Command.Item
                  key={to}
                  onSelect={() => go(to)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm aria-selected:bg-[#FAFAFA]"
                >
                  <Icon className="h-4 w-4 text-[#71717A]" />
                  {label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Legal">
              {[
                ['Privacy Policy', '/legal/privacy'],
                ['Terms of Service', '/legal/terms'],
                ['Refund & Cancellation Policy', '/legal/refunds'],
                ['Digital Delivery Policy', '/legal/delivery'],
              ].map(([label, to]) => (
                <Command.Item
                  key={to}
                  onSelect={() => go(to)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm aria-selected:bg-[#FAFAFA]"
                >
                  <FileText className="h-4 w-4 text-[#71717A]" />
                  {label}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
