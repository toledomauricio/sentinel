import { useState } from 'react';
import { ExternalLink, Clock, Tag, Loader2, Newspaper } from 'lucide-react';
import type { NewsArticle } from '@/types/sentinel';

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(dateStr).toLocaleDateString('en-US');
}

function NewsCard({ item }: { item: NewsArticle }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-lg flex flex-col gap-2 h-full cursor-pointer transition-all duration-200 group overflow-hidden"
      style={{
        background: '#0d1117',
        border: '1px solid rgba(30,40,55,0.8)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        textDecoration: 'none',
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
      {/* Thumbnail */}
      {item.urlToImage && (
        <div className="w-full h-32 overflow-hidden shrink-0">
          <img
            src={item.urlToImage}
            alt=""
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.currentTarget as HTMLElement).parentElement!.style.display = 'none';
            }}
          />
        </div>
      )}

      <div className="flex flex-col gap-2 p-4 flex-1">
        {/* Title */}
        <h3
          className="text-sm leading-snug line-clamp-2"
          style={{ color: '#e2e8f0', fontWeight: 500 }}
        >
          {item.title}
        </h3>

        {/* Description */}
        <p
          className="text-xs leading-relaxed flex-1 line-clamp-3"
          style={{ color: '#64748b' }}
        >
          {item.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid rgba(30,40,55,0.8)' }}>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Tag size={9} style={{ color: '#4a5568' }} />
              <span className="font-mono text-[10px]" style={{ color: '#94a3b8' }}>
                {item.source.name}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={9} style={{ color: '#4a5568' }} />
              <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>
                {timeAgo(item.publishedAt)}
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
    </a>
  );
}

interface NewsSectionProps {
  articles: NewsArticle[];
  loading: boolean;
  compact?: boolean;
}

export function NewsSection({ articles, loading, compact }: NewsSectionProps) {
  const [activeSource, setActiveSource] = useState<string>('ALL');
  const sources = ['ALL', ...Array.from(new Set(articles.map((a) => a.source.name)))];

  const filtered =
    activeSource === 'ALL'
      ? articles
      : articles.filter((a) => a.source.name === activeSource);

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
          <Newspaper size={14} style={{ color: '#dc143c' }} />
          <span className="font-mono text-xs tracking-widest" style={{ color: '#dc143c' }}>
            NEWS FEED
          </span>
        </div>
        <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>
          {articles.length} articles · updated now
        </span>
      </div>

      {/* Source filters */}
      <div
        className="flex items-center gap-1.5 px-4 py-2 overflow-x-auto shrink-0"
        style={{ borderBottom: '1px solid rgba(30,40,55,0.6)' }}
      >
        {sources.map((src) => (
          <button
            key={src}
            onClick={() => setActiveSource(src)}
            className="px-2.5 py-1 rounded text-[10px] font-mono whitespace-nowrap transition-all duration-150"
            style={{
              background: activeSource === src ? 'rgba(220,20,60,0.15)' : 'rgba(20,30,45,0.5)',
              border: `1px solid ${activeSource === src ? 'rgba(220,20,60,0.35)' : 'rgba(30,40,55,0.8)'}`,
              color: activeSource === src ? '#dc143c' : '#4a5568',
            }}
          >
            {src}
          </button>
        ))}
      </div>

      {/* News grid */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {loading ? (
          <div className="flex items-center justify-center h-full gap-2">
            <Loader2 size={16} className="animate-spin" style={{ color: '#dc143c' }} />
            <span className="font-mono text-xs" style={{ color: '#4a5568' }}>LOADING NEWS...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="font-mono text-xs" style={{ color: '#4a5568' }}>NO ARTICLES AVAILABLE</span>
          </div>
        ) : (
          <div
            className={`grid gap-3 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}`}
          >
            {filtered.map((item) => (
              <NewsCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
