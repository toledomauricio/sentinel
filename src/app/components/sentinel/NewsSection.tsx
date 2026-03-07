import { useState } from 'react';
import { ExternalLink, TrendingUp, Clock, Tag } from 'lucide-react';
import type { NewsItem, SeverityLevel } from './types';
import { MOCK_NEWS } from './mockData';

function severityBadge(sev?: SeverityLevel) {
  if (!sev) return null;
  const cfg = {
    critical: { color: '#dc143c', bg: 'rgba(220,20,60,0.12)', border: 'rgba(220,20,60,0.3)' },
    high: { color: '#ff6600', bg: 'rgba(255,102,0,0.1)', border: 'rgba(255,102,0,0.25)' },
    moderate: { color: '#ffd700', bg: 'rgba(255,215,0,0.08)', border: 'rgba(255,215,0,0.2)' },
    low: { color: '#7dd3c8', bg: 'rgba(125,211,200,0.08)', border: 'rgba(125,211,200,0.2)' },
    safe: { color: '#00a86b', bg: 'rgba(0,168,107,0.08)', border: 'rgba(0,168,107,0.2)' },
  };
  const c = cfg[sev];
  const labels = { critical: 'CRITICAL', high: 'HIGH', moderate: 'MODERATE', low: 'LOW', safe: 'SAFE' };
  return (
    <span
      className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm shrink-0"
      style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}
    >
      {labels[sev]}
    </span>
  );
}

function timeAgo(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString('en-US');
}

function categoryColor(cat: string) {
  const map: Record<string, string> = {
    MILITARY: '#dc143c',
    NUCLEAR: '#ff6600',
    AVIATION: '#7dd3c8',
    DIPLOMACY: '#a78bfa',
    NAVAL: '#60a5fa',
    ECONOMY: '#ffd700',
    GEOPOLITICS: '#fb923c',
    DEFENSE: '#f87171',
  };
  return map[cat] || '#64748b';
}

function NewsCard({ item }: { item: NewsItem }) {
  const catColor = categoryColor(item.category);

  return (
    <div
      className="rounded-lg p-4 flex flex-col gap-2 h-full cursor-pointer transition-all duration-200 group"
      style={{
        background: '#0d1117',
        border: '1px solid rgba(30,40,55,0.8)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.border = '1px solid rgba(220,20,60,0.3)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 0 16px rgba(220,20,60,0.1)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.border = '1px solid rgba(30,40,55,0.8)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
      }}
    >
      {/* Card header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {item.breaking && (
            <span
              className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
              style={{
                background: 'rgba(220,20,60,0.2)',
                color: '#dc143c',
                border: '1px solid rgba(220,20,60,0.4)',
                animation: 'status-blink 1s infinite',
              }}
            >
              BREAKING
            </span>
          )}
          <span
            className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
            style={{
              background: `${catColor}18`,
              color: catColor,
              border: `1px solid ${catColor}40`,
            }}
          >
            {item.category}
          </span>
        </div>
        {severityBadge(item.severity)}
      </div>

      {/* Title */}
      <h3
        className="text-sm leading-snug"
        style={{ color: '#e2e8f0', fontWeight: 500 }}
      >
        {item.title}
      </h3>

      {/* Summary */}
      <p
        className="text-xs leading-relaxed flex-1"
        style={{ color: '#64748b' }}
      >
        {item.summary}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid rgba(30,40,55,0.8)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Tag size={9} style={{ color: '#4a5568' }} />
            <span className="font-mono text-[10px]" style={{ color: '#94a3b8' }}>
              {item.source}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={9} style={{ color: '#4a5568' }} />
            <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>
              {timeAgo(item.timestamp)}
            </span>
          </div>
        </div>
        <ExternalLink
          size={11}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: '#dc143c' }}
        />
      </div>
    </div>
  );
}

interface NewsSectionProps {
  compact?: boolean;
}

export function NewsSection({ compact }: NewsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const categories = ['ALL', ...Array.from(new Set(MOCK_NEWS.map((n) => n.category)))];

  const filtered =
    activeCategory === 'ALL'
      ? MOCK_NEWS
      : MOCK_NEWS.filter((n) => n.category === activeCategory);

  return (
    <div className="flex flex-col h-full">
      {/* Section header */}
      <div
        className="flex items-center justify-between px-4 py-2.5 shrink-0"
        style={{
          borderBottom: '1px solid rgba(220,20,60,0.15)',
          background: 'rgba(220,20,60,0.03)',
        }}
      >
        <div className="flex items-center gap-2">
          <TrendingUp size={14} style={{ color: '#dc143c' }} />
          <span className="font-mono text-xs tracking-widest" style={{ color: '#dc143c' }}>
            NEWS FEED — MIDDLE EAST
          </span>
        </div>
        <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>
          {MOCK_NEWS.length} articles · updated now
        </span>
      </div>

      {/* Category filters */}
      <div
        className="flex items-center gap-1.5 px-4 py-2 overflow-x-auto shrink-0"
        style={{ borderBottom: '1px solid rgba(30,40,55,0.6)' }}
      >
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className="px-2.5 py-1 rounded text-[10px] font-mono whitespace-nowrap transition-all duration-150"
            style={{
              background: activeCategory === cat ? 'rgba(220,20,60,0.15)' : 'rgba(20,30,45,0.5)',
              border: `1px solid ${activeCategory === cat ? 'rgba(220,20,60,0.35)' : 'rgba(30,40,55,0.8)'}`,
              color: activeCategory === cat ? '#dc143c' : '#4a5568',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* News grid */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div
          className={`grid gap-3 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}`}
        >
          {filtered.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
