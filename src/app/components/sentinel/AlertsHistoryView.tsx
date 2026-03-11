import { useState, useMemo } from 'react';
import { useAlertHistory } from '@/hooks/useAlertHistory';
import type { SeverityLevel } from '@/types/sentinel';
import {
  Navigation, Cpu, Radio, AlertTriangle, Users, Filter, ChevronLeft, ChevronRight, X,
} from 'lucide-react';
import { useIsMobile } from '@/app/components/ui/use-mobile';

const THREAT_TYPES = [
  { value: 'missile', label: 'MISSILE', icon: Navigation },
  { value: 'drone', label: 'DRONE', icon: Cpu },
  { value: 'siren', label: 'SIREN', icon: Radio },
  { value: 'ground', label: 'GROUND', icon: Users },
  { value: 'chemical', label: 'CHEMICAL', icon: AlertTriangle },
] as const;

const SEV_FILTERS = [
  { value: 'critical', label: 'CRITICAL', color: '#dc143c' },
  { value: 'high', label: 'HIGH', color: '#ff6600' },
  { value: 'moderate', label: 'MODERATE', color: '#ffd700' },
  { value: 'low', label: 'LOW', color: '#7dd3c8' },
] as const;

function threatIcon(type: string) {
  const props = { size: 13 };
  switch (type) {
    case 'missile': return <Navigation {...props} />;
    case 'drone': return <Cpu {...props} />;
    case 'siren': return <Radio {...props} />;
    case 'chemical': return <AlertTriangle {...props} />;
    case 'ground': return <Users {...props} />;
    default: return <AlertTriangle {...props} />;
  }
}

const SEV_CONFIG: Record<SeverityLevel, { color: string; label: string; bg: string; border: string }> = {
  critical: { color: '#dc143c', label: 'CRITICAL', bg: 'rgba(220,20,60,0.1)', border: 'rgba(220,20,60,0.3)' },
  high: { color: '#ff6600', label: 'HIGH', bg: 'rgba(255,102,0,0.1)', border: 'rgba(255,102,0,0.25)' },
  moderate: { color: '#ffd700', label: 'MODERATE', bg: 'rgba(255,215,0,0.08)', border: 'rgba(255,215,0,0.2)' },
  low: { color: '#7dd3c8', label: 'LOW', bg: 'rgba(125,211,200,0.08)', border: 'rgba(125,211,200,0.2)' },
};

export function AlertsHistoryView() {
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [sevFilter, setSevFilter] = useState<string | null>(null);
  const { alerts, total, page, totalPages, loading, goToPage } = useAlertHistory({ limit: 30 });
  const isMobile = useIsMobile();

  const activeFilterCount = (typeFilter ? 1 : 0) + (sevFilter ? 1 : 0);

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (typeFilter && a.type !== typeFilter) return false;
      if (sevFilter && a.severity !== sevFilter) return false;
      return true;
    });
  }, [alerts, typeFilter, sevFilter]);

  const handleResetFilters = () => {
    setTypeFilter(null);
    setSevFilter(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center justify-between shrink-0"
        style={{ borderBottom: '1px solid rgba(220,20,60,0.15)', background: 'rgba(220,20,60,0.03)' }}
      >
        <div className="flex items-center gap-2">
          <Filter size={14} style={{ color: '#dc143c' }} />
          <span className="font-mono text-xs tracking-widest" style={{ color: '#dc143c' }}>
            ALERTS HISTORY
          </span>
        </div>
        <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>
          {loading ? 'Loading...' : `${total} records`} · page {page}/{totalPages || 1}
        </span>
      </div>

      {/* Type filters */}
      <div className="flex items-center gap-1.5 px-4 py-2 overflow-x-auto shrink-0"
        style={{ borderBottom: '1px solid rgba(30,40,55,0.4)' }}
      >
        <span className="font-mono text-[9px] tracking-wider shrink-0 mr-1" style={{ color: '#4a5568' }}>TYPE</span>
        {THREAT_TYPES.map((t) => {
          const active = typeFilter === t.value;
          return (
            <button
              key={t.value}
              onClick={() => setTypeFilter(active ? null : t.value)}
              className="flex items-center gap-1 px-2.5 py-1 rounded font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-all"
              style={{
                background: active ? 'rgba(220,20,60,0.15)' : 'rgba(20,30,45,0.5)',
                border: `1px solid ${active ? 'rgba(220,20,60,0.35)' : 'rgba(30,40,55,0.8)'}`,
                color: active ? '#dc143c' : '#4a5568',
              }}
            >
              <t.icon size={11} />
              {t.label}
            </button>
          );
        })}

        <span className="font-mono text-[9px]" style={{ color: 'rgba(30,40,55,0.8)' }}>|</span>

        <span className="font-mono text-[9px] tracking-wider shrink-0 mr-1" style={{ color: '#4a5568' }}>SEV</span>
        {SEV_FILTERS.map((f) => {
          const active = sevFilter === f.value;
          return (
            <button
              key={f.value}
              onClick={() => setSevFilter(active ? null : f.value)}
              className="px-2.5 py-1 rounded font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-all"
              style={{
                background: active ? `${f.color}22` : 'rgba(20,30,45,0.5)',
                border: `1px solid ${active ? `${f.color}55` : 'rgba(30,40,55,0.8)'}`,
                color: active ? f.color : '#4a5568',
                boxShadow: active ? `0 0 8px ${f.color}33` : 'none',
              }}
            >
              {f.label}
            </button>
          );
        })}

        {activeFilterCount > 0 && (
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1 px-2 py-1 rounded font-mono text-[10px] tracking-wider transition-all ml-auto"
            style={{
              background: 'rgba(220,20,60,0.1)',
              border: '1px solid rgba(220,20,60,0.3)',
              color: '#dc143c',
            }}
          >
            <X size={10} />
            CLEAR ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Content — cards on mobile, table on desktop */}
      <div className="flex-1 overflow-y-auto">
        {isMobile ? (
          <div className="flex flex-col gap-3 p-4">
            {filtered.map((alert) => {
              const cfg = SEV_CONFIG[alert.severity as SeverityLevel] ?? SEV_CONFIG.low;
              return (
                <div
                  key={alert._id}
                  className="rounded-md p-4"
                  style={{
                    background: 'rgba(10,15,25,0.4)',
                    border: `1px solid rgba(20,30,45,0.5)`,
                  }}
                >
                  {/* Top row: type + severity */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5" style={{ color: cfg.color }}>
                      {threatIcon(alert.type)}
                      <span className="font-mono text-[11px]">{alert.type.toUpperCase()}</span>
                    </div>
                    <span
                      className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
                      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
                    >
                      {cfg.label}
                    </span>
                  </div>

                  {/* Location */}
                  <div className="mb-1.5">
                    <div className="font-mono text-[11px] text-white">{alert.city}</div>
                    <div className="font-mono text-[10px]" style={{ color: '#4a5568' }}>{alert.region}</div>
                  </div>

                  {/* Description */}
                  <p
                    className="text-[11px] line-clamp-2 mb-2"
                    style={{ color: '#64748b' }}
                  >
                    {alert.description}
                  </p>

                  {/* Bottom row: time + status */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>
                      {new Date(alert.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {alert.active ? (
                      <span
                        className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
                        style={{
                          background: 'rgba(220,20,60,0.15)',
                          color: '#dc143c',
                          border: '1px solid rgba(220,20,60,0.3)',
                          animation: 'status-blink 1s infinite',
                        }}
                      >
                        ACTIVE
                      </span>
                    ) : (
                      <span
                        className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
                        style={{
                          background: 'rgba(0,168,107,0.1)',
                          color: '#00a86b',
                          border: '1px solid rgba(0,168,107,0.2)',
                        }}
                      >
                        RESOLVED
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10"
              style={{ background: '#060a0e', borderBottom: '1px solid rgba(30,40,55,0.8)' }}
            >
              <tr>
                {['TYPE', 'LEVEL', 'LOCATION', 'DESCRIPTION', 'TIME', 'STATUS'].map((col) => (
                  <th
                    key={col}
                    className="px-3 py-2 text-left font-mono text-[9px] tracking-widest"
                    style={{ color: '#4a5568' }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((alert, i) => {
                const cfg = SEV_CONFIG[alert.severity as SeverityLevel] ?? SEV_CONFIG.low;
                return (
                  <tr
                    key={alert._id}
                    style={{
                      background: i % 2 === 0 ? 'rgba(10,15,25,0.4)' : 'transparent',
                      borderBottom: '1px solid rgba(20,30,45,0.5)',
                    }}
                  >
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5" style={{ color: cfg.color }}>
                        {threatIcon(alert.type)}
                        <span className="font-mono text-[10px]">{alert.type.toUpperCase()}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
                        style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
                      >
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-mono text-[10px] text-white">{alert.city}</div>
                      <div className="font-mono text-[9px]" style={{ color: '#4a5568' }}>{alert.region}</div>
                    </td>
                    <td className="px-3 py-2.5 max-w-xs">
                      <span className="text-[11px]" style={{ color: '#64748b' }}>
                        {alert.description.length > 80
                          ? alert.description.slice(0, 80) + '...'
                          : alert.description}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>
                        {new Date(alert.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      {alert.active ? (
                        <span
                          className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
                          style={{
                            background: 'rgba(220,20,60,0.15)',
                            color: '#dc143c',
                            border: '1px solid rgba(220,20,60,0.3)',
                            animation: 'status-blink 1s infinite',
                          }}
                        >
                          ACTIVE
                        </span>
                      ) : (
                        <span
                          className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
                          style={{
                            background: 'rgba(0,168,107,0.1)',
                            color: '#00a86b',
                            border: '1px solid rgba(0,168,107,0.2)',
                          }}
                        >
                          RESOLVED
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          className="flex items-center justify-center gap-3 px-4 py-2 shrink-0"
          style={{ borderTop: '1px solid rgba(30,40,55,0.6)' }}
        >
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="flex items-center justify-center gap-1 px-2 py-1 rounded font-mono text-[10px] transition-all"
            style={{
              minHeight: isMobile ? '44px' : undefined,
              minWidth: isMobile ? '44px' : undefined,
              background: page > 1 ? 'rgba(220,20,60,0.1)' : 'transparent',
              border: `1px solid ${page > 1 ? 'rgba(220,20,60,0.3)' : 'rgba(30,40,55,0.5)'}`,
              color: page > 1 ? '#dc143c' : '#4a5568',
              opacity: page <= 1 ? 0.4 : 1,
            }}
          >
            <ChevronLeft size={11} /> PREV
          </button>
          <span className="font-mono text-[10px]" style={{ color: '#64748b' }}>
            {page} / {totalPages}
          </span>
          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            className="flex items-center justify-center gap-1 px-2 py-1 rounded font-mono text-[10px] transition-all"
            style={{
              minHeight: isMobile ? '44px' : undefined,
              minWidth: isMobile ? '44px' : undefined,
              background: page < totalPages ? 'rgba(220,20,60,0.1)' : 'transparent',
              border: `1px solid ${page < totalPages ? 'rgba(220,20,60,0.3)' : 'rgba(30,40,55,0.5)'}`,
              color: page < totalPages ? '#dc143c' : '#4a5568',
              opacity: page >= totalPages ? 0.4 : 1,
            }}
          >
            NEXT <ChevronRight size={11} />
          </button>
        </div>
      )}
    </div>
  );
}
