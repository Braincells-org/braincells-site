import React, { useEffect, useState } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

interface RoadmapItem {
  id: string;
  product_slug: string;
  lane: 'now' | 'next' | 'exploring';
  title: string;
  description: string;
}

export function RoadmapStrip({ productSlug }: { productSlug?: string }) {
  const { isAuthenticated, profile } = useApp();
  const [items, setItems] = useState<RoadmapItem[]>([]);
  const [votes, setVotes] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      setUnavailable(true);
      return;
    }
    let active = true;
    let query = supabase
      .from('roadmap_items')
      .select('id, product_slug, lane, title, description')
      .order('created_at', { ascending: false });
    if (productSlug) query = query.eq('product_slug', productSlug);

    query.then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setUnavailable(true);
        setLoading(false);
        return;
      }
      setItems((data ?? []) as RoadmapItem[]);
      setLoading(false);
    });

    if (isAuthenticated && profile.id) {
      supabase
        .from('roadmap_votes')
        .select('item_id')
        .eq('user_id', profile.id)
        .then(({ data }) => {
          if (!active) return;
          setVotes(new Set((data ?? []).map((r) => r.item_id)));
        });
    }

    return () => {
      active = false;
    };
  }, [productSlug, isAuthenticated, profile.id]);

  // Gracefully hide when migration isn't applied yet or no real items exist (zero fake rows)
  if (loading || unavailable || items.length === 0) return null;

  const toggleVote = async (itemId: string) => {
    if (!isAuthenticated || !supabase || !profile.id) return;
    setBusyId(itemId);
    const has = votes.has(itemId);
    const next = new Set(votes);
    if (has) {
      next.delete(itemId);
      await supabase.from('roadmap_votes').delete().eq('item_id', itemId).eq('user_id', profile.id);
    } else {
      next.add(itemId);
      await supabase.from('roadmap_votes').upsert({ item_id: itemId, user_id: profile.id });
    }
    setVotes(next);
    setBusyId(null);
  };

  const lanes: { key: RoadmapItem['lane']; label: string }[] = [
    { key: 'now', label: 'Now' },
    { key: 'next', label: 'Next' },
    { key: 'exploring', label: 'Exploring' },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="bc-eyebrow">Roadmap</p>
      <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
        Now · Next · Exploring
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {lanes.map((lane) => {
          const laneItems = items.filter((i) => i.lane === lane.key);
          return (
            <div key={lane.key} className="rounded-[18px] border border-[#E4E4E7] bg-[#FAFAFA] p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                {lane.label}
              </p>
              <div className="mt-3 space-y-2.5">
                {laneItems.length === 0 ? (
                  <p className="text-xs text-[#71717A]">No entries published yet.</p>
                ) : (
                  laneItems.map((it) => {
                    const voted = votes.has(it.id);
                    return (
                      <div key={it.id} className="rounded-[12px] border border-[#E4E4E7] bg-white p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-[#09090B]">{it.title}</p>
                          {isAuthenticated && (
                            <button
                              type="button"
                              disabled={busyId === it.id}
                              onClick={() => void toggleVote(it.id)}
                              className={cn(
                                'inline-flex h-6 shrink-0 items-center gap-0.5 rounded-full border px-2 font-mono text-[10px]',
                                voted
                                  ? 'border-[#09090B] bg-[#09090B] text-white'
                                  : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#09090B]'
                              )}
                              aria-label={voted ? 'Remove upvote' : 'Upvote roadmap item'}
                            >
                              {busyId === it.id ? (
                                <Loader2 className="h-2.5 w-2.5 animate-spin" />
                              ) : (
                                <ArrowUp className="h-2.5 w-2.5" />
                              )}
                              {voted ? 'Voted' : 'Vote'}
                            </button>
                          )}
                        </div>
                        {it.description && (
                          <p className="mt-1 text-[11px] leading-relaxed text-[#52525B]">{it.description}</p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
