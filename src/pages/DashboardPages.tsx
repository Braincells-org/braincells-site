import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Copy, Check, Download } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import LatticeLoader from '@/components/reactbits/LatticeLoader';
import ProfileCard from '@/components/reactbits/ProfileCard';
import CodeSlots from '@/components/reactbits/CodeSlots';
import SlideCommit from '@/components/reactbits/SlideCommit';
import HoldButton from '@/components/reactbits/HoldButton';
import AgentGate from '@/components/reactbits/AgentGate';
import TextType from '@/components/reactbits/TextType';
import FoldSend from '@/components/reactbits/FoldSend';
import PeekRating from '@/components/reactbits/PeekRating';
import { Badge, Input, Label, Switch, Textarea } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { PRODUCTS } from '@/content/siteData';
import { useApp } from '@/contexts/AppContext';
import { TIER_LIMITS, hasTier } from '@/lib/entitlements';
import { formatRelativeTime } from '@/lib/utils';

const svgAvatar = (initials: string, bg = '#09090B') =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="${bg}"/><text x="60" y="72" font-family="sans-serif" font-size="38" font-weight="700" fill="white" text-anchor="middle">${initials}</text></svg>`)}`;

export function DashboardOverviewPage() {
  const { profile, apiKeys, auditLogs } = useApp();
  const limits = TIER_LIMITS[profile.planTier];
  const activeKeys = apiKeys.filter((k) => !k.revokedAt).length;

  return (
    <DashboardShell title="Overview">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.03em]">Welcome, {profile.displayName}</h1>
            <p className="font-mono text-xs text-[#71717A]">@{profile.handle} · {profile.planTier.toUpperCase()}</p>
          </div>
          <LatticeLoader label="Active Session" showTimer={false} color="#059669" />
        </div>

        {/* Grouped inset App Launcher */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((p) => (
            <Link key={p.slug} to={`/products/${p.slug}`} className="rounded-[16px] border border-[#E4E4E7] bg-white p-4 transition-colors hover:border-[#09090B]">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] font-mono text-xs font-bold text-white" style={{ backgroundColor: p.signature }}>{p.name[0]}</span>
                <ArrowUpRight className="h-4 w-4 text-[#71717A]" />
              </div>
              <p className="mt-3 font-display text-sm font-semibold">{p.name}</p>
              <p className="font-mono text-[10px] text-[#71717A]">{p.stage}</p>
            </Link>
          ))}
        </div>

        {/* macOS Grouped Inset Summary */}
        <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
          <div className="flex items-center justify-between px-5 py-4 text-sm">
            <span className="font-medium text-[#09090B]">Active API keys</span>
            <span className="font-mono text-xs text-[#71717A]">{activeKeys} / {limits.apiKeys}</span>
          </div>
          <div className="px-5 py-4 text-xs text-[#71717A]">
            No API usage yet — create a key inside Developer & API to start tracking.
          </div>
          <div className="px-5 py-4 text-xs text-[#71717A]">
            {auditLogs.length === 0 ? 'No activity recorded yet.' : `${auditLogs[0].action} · ${auditLogs[0].target} (${formatRelativeTime(auditLogs[0].time)})`}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardPreferencesPage() {
  const { profile, reducedMotion, setReducedMotion, accentColor, setAccentColor, density, setDensity } = useApp();
  const canPro = hasTier(profile.planTier, 'pro');
  const initials = (profile.displayName || 'BC').slice(0, 2).toUpperCase();

  return (
    <DashboardShell title="Appearance">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* macOS System Settings Grouped Inset List */}
        <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white lg:col-span-7">
          <div className="flex items-center justify-between px-5 py-4">
            <div><p className="text-sm font-medium">Reduced Motion <Badge variant="emerald">FREE</Badge></p><p className="text-xs text-[#71717A]">Disables scroll inertia and kinetic loops.</p></div>
            <Switch checked={reducedMotion} onCheckedChange={setReducedMotion} />
          </div>
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div><p className="text-sm font-medium">Accent Highlights <Badge variant="blue">CORE</Badge></p></div>
            <div className="flex gap-2">
              {['#2563EB', '#09090B', '#6366F1', '#059669', '#D97706'].map((c) => (
                <button key={c} type="button" onClick={() => setAccentColor(c)} className={`h-6 w-6 rounded-full border-2 ${accentColor === c ? 'border-[#09090B]' : 'border-transparent'}`} style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-sm font-medium">UI Density <Badge variant="indigo">PLUS</Badge></p>
            <div className="inline-flex rounded-full border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
              {(['comfortable', 'compact'] as const).map((d) => (
                <button key={d} type="button" onClick={() => setDensity(d)} className={`rounded-full px-3 py-1 text-xs capitalize ${density === d ? 'bg-white font-medium shadow-xs' : 'text-[#71717A]'}`}>{d}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-sm font-medium">3D Profile Card <Badge variant="obsidian">PRO</Badge></p>
            <Link to="/pricing" className="text-xs font-medium text-[#2563EB] hover:underline">
              {canPro ? 'Active' : 'Previewing'}
            </Link>
          </div>
        </div>
        <div className="flex flex-col items-center gap-4 lg:col-span-5">
          <ProfileCard
            variant={canPro ? 'pro' : 'light'}
            accentColor={accentColor}
            initials={initials}
            categoryBadge={canPro ? 'Pro Pass' : 'Preview'}
            verifiedBadge={canPro ? 'Verified' : undefined}
            name={profile.displayName}
            title={profile.roleTitle}
            handle={profile.handle}
            tags={[density === 'compact' ? 'Compact Density' : 'Comfortable Density', `${profile.planTier.toUpperCase()} Tier`]}
            status={canPro ? 'Pro Active' : 'Preview'}
            statusColor={accentColor}
            contactText="View Profile"
            contactHref={`/u/@${profile.handle}`}
          />
          {!canPro && <Link to="/pricing" className="rounded-full bg-[#09090B] px-5 py-2 text-xs font-medium text-white">Unlock with BrainCells Pro</Link>}
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardProfilePage() {
  const { profile, updateProfile } = useApp();
  const initials = (profile.displayName || 'BC').slice(0, 2).toUpperCase();
  return (
    <DashboardShell title="Public Profile">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
          <div className="p-5 space-y-1.5"><Label>Display Name</Label><Input value={profile.displayName} onChange={(e) => updateProfile({ displayName: e.target.value })} /></div>
          <div className="p-5 space-y-1.5"><Label>@handle</Label><Input value={profile.handle} onChange={(e) => updateProfile({ handle: e.target.value })} /></div>
          <div className="p-5 space-y-1.5"><Label>Bio</Label><Textarea value={profile.bio} onChange={(e) => updateProfile({ bio: e.target.value })} placeholder="Add a short bio..." /></div>
          <div className="flex justify-end p-4"><Link to={`/u/@${profile.handle}`} className="rounded-full border border-[#E4E4E7] px-4 py-1.5 text-xs font-medium hover:bg-[#FAFAFA]">View public page</Link></div>
        </div>
        <div className="flex justify-center">
          <ProfileCard
            variant={hasTier(profile.planTier, 'pro') ? 'pro' : 'light'}
            initials={initials}
            categoryBadge="BrainCells ID"
            name={profile.displayName}
            title={profile.bio || profile.roleTitle}
            handle={profile.handle}
            tags={[profile.roleTitle]}
            status="Profile Preview"
            statusColor="#059669"
            contactText="Public Page"
            contactHref={`/u/@${profile.handle}`}
          />
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardSecurityPage() {
  const { mfaEnabled, toggleMfa, sessions, revokeOtherSessions, profile, requestDelete, cancelDelete, auditLogs } = useApp();
  const [otp, setOtp] = useState('');
  return (
    <DashboardShell title="Security & MFA">
      <div className="space-y-6">
        <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
          <div className="space-y-4 p-5">
            <div className="flex justify-between"><h2 className="text-sm font-semibold">TOTP MFA</h2><Badge variant={mfaEnabled ? 'emerald' : 'default'}>{mfaEnabled ? 'Enabled' : 'Off'}</Badge></div>
            <CodeSlots value={otp} onChange={setOtp} status={otp.length === 6 ? 'success' : 'idle'} />
            <Button size="sm" onClick={() => { if (otp.length === 6) { toggleMfa(!mfaEnabled); setOtp(''); } }}>Toggle MFA</Button>
          </div>
          <div className="space-y-3 p-5">
            <h2 className="text-sm font-semibold">Active Sessions</h2>
            {sessions.map((s) => <div key={s.id} className="flex justify-between text-xs"><span>{s.device}</span><Badge variant="emerald">{s.seen}</Badge></div>)}
            <SlideCommit label="Slide to revoke others" doneLabel="Revoked" onConfirm={revokeOtherSessions} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div><h2 className="text-sm font-semibold text-[#DC2626]">Delete Account</h2><p className="text-xs text-[#71717A]">14-day grace period before purge.</p></div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => { const b = new Blob([JSON.stringify({ profile, auditLogs }, null, 2)], { type: 'application/json' }); const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = 'braincells-export.json'; a.click(); }}><Download className="h-3.5 w-3.5" /> Export JSON</Button>
              {profile.deletionRequestedAt ? <Button size="sm" variant="outline" onClick={cancelDelete}>Cancel</Button> : <HoldButton fillColor="#DC2626" textColor="#DC2626" fillTextColor="#FFFFFF" holdTime={1500} onHold={requestDelete}>Hold to Delete</HoldButton>}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardDeveloperPage() {
  const { apiKeys, createApiKey, revokeApiKey, profile } = useApp();
  const [label, setLabel] = useState('');
  const [plain, setPlain] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  return (
    <DashboardShell title="Developer & API">
      <div className="space-y-6">
        <div className="rounded-[16px] border border-[#27272A] bg-[#09090B] p-4 font-mono text-xs text-white">
          <TextType text={['curl https://api.braincells-org.pages.dev/v1/whoami -H "Authorization: Bearer bc_live_YOUR_KEY"']} prefix="$ " prefixColor="#2563EB" cursorStyle="bar" cursorColor="#2563EB" loop={false} />
        </div>
        <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
          <div className="space-y-4 p-5">
            <div className="flex justify-between"><h2 className="text-sm font-semibold">Mint SHA-256 API Key</h2><Badge>{apiKeys.filter((k) => !k.revokedAt).length} / {TIER_LIMITS[profile.planTier].apiKeys}</Badge></div>
            <Input placeholder="Key label" value={label} onChange={(e) => setLabel(e.target.value)} />
            <AgentGate title="Key Scopes" description="kestrel:read & kestrel:infer" folderColor="#2563EB" />
            {err && <p className="font-mono text-xs text-[#DC2626]">{err}</p>}
            {plain && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#059669]/40 bg-[#059669]/5 p-2.5 font-mono text-[10px]">
                <span className="truncate">{plain}</span>
                <button type="button" onClick={() => { navigator.clipboard.writeText(plain).catch(() => {}); setCopied(true); }}>{copied ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5" />}</button>
              </div>
            )}
            <Button size="sm" onClick={() => { const r = createApiKey(label || 'API Key', ['kestrel:read']); if (r.error) setErr(r.error); else { setErr(null); setPlain(r.plaintext ?? null); setLabel(''); } }}>Create Key</Button>
          </div>
          <div className="p-5 text-xs text-[#71717A]">
            {apiKeys.length === 0 ? 'No API usage yet — create a key to start tracking.' : apiKeys.map((k) => (
              <div key={k.id} className="flex items-center justify-between py-2">
                <span><strong className="text-[#09090B]">{k.label}</strong> <code className="ml-2">{k.keyPrefix}…</code></span>
                {k.revokedAt ? <Badge variant="crimson">Revoked</Badge> : <HoldButton fillColor="#DC2626" textColor="#DC2626" fillTextColor="#FFFFFF" holdTime={1500} size="sm" onHold={() => revokeApiKey(k.id)}>Hold to Revoke</HoldButton>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardBillingPage() {
  const { profile, gstin, setGstin } = useApp();
  return (
    <DashboardShell title="Billing & Tax">
      <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
        <div className="flex items-center justify-between p-5">
          <div><p className="font-mono text-[10px] uppercase text-[#71717A]">Current Plan</p><h1 className="font-display text-xl font-semibold capitalize">BrainCells {profile.planTier}</h1></div>
          <Link to="/pricing" className="rounded-full bg-[#09090B] px-4 py-1.5 text-xs font-medium text-white">Change plan</Link>
        </div>
        <div className="space-y-2 p-5">
          <Label>GSTIN / VAT ID</Label>
          <Input value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} placeholder="Enter GSTIN / VAT ID" />
        </div>
        <div className="p-5 text-xs text-[#71717A]">No invoices yet.</div>
      </div>
    </DashboardShell>
  );
}

export function DashboardTeamPage() {
  return (
    <DashboardShell title="Team">
      <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
        <div className="p-5"><h1 className="font-display text-xl font-semibold">BrainCells Core</h1><p className="text-xs text-[#71717A]">RBAC: Owner · Admin · Developer · Viewer</p></div>
        <div className="p-5 text-xs text-[#71717A]">No additional team seats invited yet.</div>
        <div className="p-5"><SlideCommit label="Slide to transfer ownership" doneLabel="Queued" /></div>
      </div>
    </DashboardShell>
  );
}

export function DashboardSupportPage() {
  const { createTicket, tickets, rateTicket } = useApp();
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <DashboardShell title="Support">
      <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
        <div className="space-y-4 p-5">
          <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          <Textarea placeholder="Describe the issue..." value={msg} onChange={(e) => setMsg(e.target.value)} />
          <FoldSend label="Send Ticket" successLabel="Sent" width={196} height={44} radius={999} background="#09090B" color="#FFFFFF" successColor="#059669" onSend={async () => { if (!subject || !msg) throw new Error('Enter a subject and message.'); createTicket(subject, 'Portal', msg); setSubject(''); setMsg(''); }} />
        </div>
        <div className="p-5">
          {tickets.length === 0 ? <p className="text-xs text-[#71717A]">No tickets yet.</p> : tickets.map((t) => (
            <div key={t.id} className="py-2"><div className="flex justify-between text-xs"><span className="font-medium">{t.subject}</span><Badge>{t.status}</Badge></div><PeekRating defaultValue={t.rating ?? 0} onChange={(r) => rateTicket(t.id, r)} size={16} /></div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
