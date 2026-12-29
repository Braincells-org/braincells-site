import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import Magnet from '@/components/reactbits/Magnet';
import FoldSend from '@/components/reactbits/FoldSend';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label, Textarea } from '@/components/ui/primitives';
import { COMPANY } from '@/content/company';
import { useApp } from '@/contexts/AppContext';

const ROLES = [
  { title: 'Full-Stack Engineer', stack: 'Remote · React / TypeScript / Supabase' },
  { title: 'UI/UX & Motion Designer', stack: 'Remote · Design Systems / Interfaces' },
  { title: 'ML / SLM Research Collaborator', stack: 'Remote · PyTorch / Kestrel-126M' },
  { title: 'Video & Product Editor', stack: 'Remote · Cliance & Brand Showcase' },
];

const SPLIT_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 30,
  mass: 0.9,
};

export function CareersSplitSection() {
  const { isAuthenticated, createTicket } = useApp();
  const [open, setOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [note, setNote] = useState('');

  return (
    <section
      id="careers"
      className="overflow-x-clip border-y border-[#E4E4E7] bg-[#FAFAFA] py-28 sm:py-36"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          layout
          transition={SPLIT_SPRING}
          className={
            open
              ? 'flex flex-col gap-10 md:flex-row md:items-start md:justify-between'
              : 'flex flex-col items-center text-center'
          }
        >
          {/* Left / Center Anchor Column (flies smoothly from center to left!) */}
          <motion.div
            layout
            transition={SPLIT_SPRING}
            className={
              open
                ? 'flex w-full shrink-0 flex-col items-start text-left md:w-[320px]'
                : 'flex flex-col items-center text-center'
            }
          >
            <p className="bc-eyebrow">
              Careers
            </p>
            <motion.h2
              layout="position"
              transition={SPLIT_SPRING}
              className={
                open
                  ? 'mt-3 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#09090B]'
                  : 'mt-3 max-w-2xl font-display text-[clamp(2.2rem,4.2vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#09090B]'
              }
            >
              Build what comes next with us.
            </motion.h2>

            {open ? (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.25 }}
                className="mt-3 text-sm leading-relaxed text-[#52525B]"
              >
                Open remote roles across engineering, design, research, and media.
              </motion.p>
            ) : (
              <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-[#52525B]">
                Remote roles across BrainCells platforms and research.
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnet padding={36} magnetStrength={2.5} disabled={open}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  transition={SPLIT_SPRING}
                  onClick={() => setOpen((v) => !v)}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#09090B] px-7 text-sm font-medium text-white transition-colors hover:bg-[#18181B]"
                >
                  <span>Need a job?</span>
                  {open && <X className="h-3.5 w-3.5 text-[#A1A1AA]" />}
                </motion.button>
              </Magnet>

              <AnimatePresence>
                {open && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={SPLIT_SPRING}
                    onClick={() => setOpen(false)}
                    className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2 text-xs font-medium text-[#71717A] transition-colors hover:border-[#D4D4D8] hover:text-[#09090B]"
                  >
                    Close
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Right Panel: Available Job Roles sliding cleanly in from right */}
          <AnimatePresence mode="popLayout">
            {open && (
              <motion.div
                key="roles-panel"
                initial={{ opacity: 0, x: 80 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 80 }}
                transition={SPLIT_SPRING}
                className="w-full min-w-0 flex-1 rounded-[24px] border border-[#E4E4E7] bg-white p-3"
              >
                <div className="space-y-2">
                  {ROLES.map((role) => (
                    <div
                      key={role.title}
                      className="group flex flex-col justify-between gap-3 rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-5 py-4 transition-colors duration-150 hover:border-[#D4D4D8] hover:bg-white sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-sm font-semibold text-[#09090B]">
                          {role.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#71717A]">
                          {role.stack}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedRole(role.title)}
                        className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:border-[#09090B] hover:bg-[#09090B] hover:text-white"
                      >
                        Apply <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Application Modal with FoldSend */}
      <Dialog open={Boolean(selectedRole)} onOpenChange={(o) => !o && setSelectedRole(null)}>
        <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-semibold text-[#09090B]">
              Apply — {selectedRole}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#71717A]">
              Share your background and work links. Our team reviews every note directly.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.com" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Input value={selectedRole ?? ''} readOnly className="bg-[#FAFAFA]" />
            </div>
            <div className="space-y-1.5">
              <Label>Portfolio / GitHub URL</Label>
              <Input value={portfolio} onChange={(e) => setPortfolio(e.target.value)} placeholder="https://github.com/..." />
            </div>
            <div className="space-y-1.5">
              <Label>Note</Label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="What have you built recently?" />
            </div>
            <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3 text-xs leading-relaxed text-[#71717A]">
              {isAuthenticated ? (
                <span>Applications are saved straight to your tracked support tickets for review.</span>
              ) : (
                <span>
                  Send your role interest and links directly to{' '}
                  <a
                    href={`mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(
                      `Role Application: ${selectedRole ?? 'BrainCells'}`
                    )}&body=${encodeURIComponent(
                      `Name: ${name}\nEmail: ${email}\nPortfolio: ${portfolio}\n\n${note}`
                    )}`}
                    className="font-medium text-[#2563EB] hover:underline"
                  >
                    {COMPANY.supportEmail}
                  </a>
                  , or log in to submit a tracked application.
                </span>
              )}
            </div>
            {isAuthenticated ? (
              <div className="flex justify-end pt-1">
                <FoldSend
                  label="Submit Application"
                  successLabel="Sent"
                  width={220}
                  height={46}
                  radius={999}
                  background="#09090B"
                  color="#FFFFFF"
                  successColor="#059669"
                  onSend={async () => {
                    if (!name.trim() || !email.trim()) {
                      throw new Error('Enter your name and email.');
                    }
                    const res = await createTicket(
                      `Role Application: ${selectedRole}`,
                      'Careers',
                      `Name: ${name}\nEmail: ${email}\nPortfolio: ${portfolio || '—'}\n\n${note}`,
                      { role: selectedRole, pathname: '/#careers' }
                    );
                    if (!res.ok) throw new Error(res.error || 'Could not submit application.');
                    setName('');
                    setEmail('');
                    setPortfolio('');
                    setNote('');
                  }}
                />
              </div>
            ) : (
              <div className="flex justify-end gap-2 pt-1">
                <a
                  href={`mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(
                    `Role Application: ${selectedRole ?? 'BrainCells'}`
                  )}&body=${encodeURIComponent(
                    `Name: ${name}\nEmail: ${email}\nPortfolio: ${portfolio}\n\n${note}`
                  )}`}
                  className="inline-flex h-10 items-center rounded-full bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-[#18181B]"
                >
                  Open email app
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole(null);
                    setName('');
                    setEmail('');
                    setPortfolio('');
                    setNote('');
                  }}
                  className="inline-flex h-10 items-center rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
