import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ProfileCard from '@/components/reactbits/ProfileCard';
import PixelCard from '@/components/reactbits/PixelCard';
import { MaskedAvatars } from '@/components/vengeance/masked-avatars';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { useApp } from '@/contexts/AppContext';
import { useIsDark } from '@/components/ui/theme-toggle';
import { hasTier } from '@/lib/entitlements';
import { CLIANCE_PREVIEW_CATEGORIES } from '@/content/siteData';

const svgAvatar = (initials: string, bg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="${bg}"/><text x="60" y="72" font-family="sans-serif" font-size="38" font-weight="700" fill="white" text-anchor="middle">${initials}</text></svg>`)}`;

export function PublicProfilePage() {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const { profile } = useApp();
  const isDark = useIsDark();
  const h = (handle ?? profile.handle).replace(/^@/, '');
  const pro = hasTier(profile.planTier, 'pro');
  const initials = (profile.displayName || 'BC').slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <div className="grid items-stretch gap-6 md:grid-cols-12">
        <div className="flex justify-center md:col-span-6">
          <ProfileCard
            variant={pro || isDark ? 'pro' : 'light'}
            initials={initials}
            categoryBadge={pro ? 'Pro Pass' : 'BrainCells ID'}
            verifiedBadge={pro ? 'Verified' : undefined}
            name={profile.displayName}
            title={profile.bio || profile.roleTitle}
            handle={h}
            tags={[profile.roleTitle, `${profile.planTier.toUpperCase()} Tier`]}
            status={pro ? 'Pro Active' : 'Member'}
            statusColor={pro ? '#059669' : '#2563EB'}
            contactText="Dashboard"
            onContactClick={() => navigate('/dashboard')}
          />
        </div>
        <div className="md:col-span-6">
          <PixelCard theme={isDark ? 'dark' : 'light'} colors="#2563eb,#6366f1,#93c5fd" radius={20} className="h-full min-h-[240px] w-full">
            <div className="relative z-10 flex h-full flex-col justify-between p-6">
              <div>
                <Badge variant={pro ? 'emerald' : 'default'}>{profile.planTier.toUpperCase()}</Badge>
                <p className="mt-4 text-sm leading-relaxed text-[#18181B]">
                  {profile.bio || 'No bio added yet.'}
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="w-fit">
                <Link to="/dashboard/profile">Edit Profile</Link>
              </Button>
            </div>
          </PixelCard>
        </div>
      </div>
    </div>
  );
}

export function PublicOrgPage() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#E4E4E7] bg-white p-8">
        <div>
          <Badge variant="emerald">Organization</Badge>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
            {slug === 'braincells' ? 'BrainCells' : slug}
          </h1>
          <p className="font-mono text-xs text-[#71717A]">/org/@{slug ?? 'braincells'}</p>
        </div>
        <MaskedAvatars
          size={42}
          avatars={CLIANCE_PREVIEW_CATEGORIES.map((c) => ({ name: c.name, avatar: svgAvatar(c.initials, c.color) }))}
        />
      </div>
    </div>
  );
}
