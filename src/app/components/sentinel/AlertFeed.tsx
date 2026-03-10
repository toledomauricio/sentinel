import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Navigation,
  Radio,
  Cpu,
  Users,
} from 'lucide-react';
import type { Alert as BackendAlert } from '@/types/sentinel';
import type { SeverityLevel, ThreatType } from './types';

function threatIcon(type: string, size = 13) {
  const props = { size };
  switch (type) {
    case 'missile': return <Navigation {...props} />;
    case 'drone': return <Cpu {...props} />;
    case 'siren': return <Radio {...props} />;
    case 'chemical': return <AlertTriangle {...props} />;
    case 'ground': return <Users {...props} />;
    default: return <AlertTriangle {...props} />;
  }
}

function threatLabel(type: string) {
  const labels: Record<string, string> = {
    missile: 'MISSILE',
    drone: 'DRONE',
    siren: 'SIREN',
    chemical: 'CHEMICAL',
    ground: 'GROUND',
  };
  return labels[type] || type.toUpperCase();
}

function severityConfig(sev: SeverityLevel) {
  switch (sev) {
    case 'critical':
      return {
        color: '#dc143c',
        bg: 'rgba(220,20,60,0.08)',
        border: 'rgba(220,20,60,0.3)',
        label: 'CRITICAL',
        glow: '0 0 8px rgba(220,20,60,0.2)',
      };
    case 'high':
      return {
        color: '#ff6600',
        bg: 'rgba(255,102,0,0.07)',
        border: 'rgba(255,102,0,0.25)',
        label: 'HIGH',
        glow: '0 0 6px rgba(255,102,0,0.15)',
      };
    case 'moderate':
      return {
        color: '#ffd700',
        bg: 'rgba(255,215,0,0.05)',
        border: 'rgba(255,215,0,0.2)',
        label: 'MODERATE',
        glow: 'none',
      };
    case 'low':
      return {
        color: '#7dd3c8',
        bg: 'rgba(125,211,200,0.05)',
        border: 'rgba(125,211,200,0.2)',
        label: 'LOW',
        glow: 'none',
      };
    default:
      return {
        color: '#7dd3c8',
        bg: 'rgba(125,211,200,0.05)',
        border: 'rgba(125,211,200,0.2)',
        label: 'UNKNOWN',
        glow: 'none',
      };
  }
}

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function AlertCard({ alert, isNew }: { alert: BackendAlert; isNew?: boolean }) {
  const cfg = severityConfig(alert.severity);
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="rounded cursor-pointer transition-all duration-200 p-3 md:py-2 md:px-2.5 min-h-[44px]"
      style={{
        background: expanded ? cfg.bg : 'transparent',
        border: `1px solid ${expanded ? cfg.border : 'rgba(30,34,46,0.6)'}`,
        boxShadow: expanded ? cfg.glow : 'none',
        animation: isNew ? 'alert-slide-down 0.4s ease forwards' : 'none',
      }}
      onClick={() => setExpanded((e) => !e)}
    >
      <div className="flex items-start gap-2">
        {/* Severity indicator */}
        <div className="flex flex-col items-center gap-1 pt-0.5">
          <div
            className="w-1.5 h-full rounded-full"
            style={{
              background: cfg.color,
              minHeight: '32px',
              boxShadow: `0 0 4px ${cfg.color}`,
              opacity: alert.active ? 1 : 0.4,
              animation: alert.active && alert.severity === 'critical' ? 'threat-pulse 1.5s infinite' : 'none',
            }}
          />
        </div>

        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-center justify-between gap-1 mb-1">
            <div className="flex items-center gap-1.5">
              <span style={{ color: cfg.color }}>{threatIcon(alert.type, 11)}</span>
              <span
                className="font-mono text-[11px] md:text-[10px] tracking-wider"
                style={{ color: cfg.color }}
              >
                {threatLabel(alert.type)}
              </span>
              {alert.active && (
                <span
                  className="font-mono text-[8px] px-1 py-0.5 rounded-sm"
                  style={{
                    background: 'rgba(220,20,60,0.2)',
                    color: '#dc143c',
                    border: '1px solid rgba(220,20,60,0.3)',
                    animation: 'status-blink 1s infinite',
                  }}
                >
                  LIVE
                </span>
              )}
            </div>
            <span className="font-mono text-[9px] shrink-0" style={{ color: '#4a5568' }}>
              {timeAgo(alert.timestamp)}
            </span>
          </div>

          {/* Location */}
          <div className="font-mono text-[11px] md:text-[10px] mb-0.5" style={{ color: '#94a3b8' }}>
            📍 {alert.city} — {alert.region}
          </div>

          {/* Severity badge */}
          <div className="flex items-center gap-2">
            <span
              className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm"
              style={{
                background: cfg.bg,
                color: cfg.color,
                border: `1px solid ${cfg.border}`,
              }}
            >
              {cfg.label}
            </span>
            {alert.estimatedImpact && alert.active && (
              <span className="font-mono text-[9px]" style={{ color: '#ff6600' }}>
                ETA: {alert.estimatedImpact}
              </span>
            )}
          </div>

          {/* Description (expanded) */}
          {expanded && (
            <div
              className="mt-2 font-mono text-[11px] md:text-[10px] leading-relaxed"
              style={{ color: '#64748b', borderTop: `1px solid ${cfg.border}`, paddingTop: '6px' }}
            >
              {alert.description}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface AlertFeedProps {
  simulationActive?: boolean;
  liveAlerts: BackendAlert[];
  loading?: boolean;
}

export function AlertFeed({ simulationActive, liveAlerts, loading }: AlertFeedProps) {
  const [alerts, setAlerts] = useState<BackendAlert[]>(liveAlerts);
  const [filter, setFilter] = useState<'all' | 'active'>('all');
  const [newAlertIds, setNewAlertIds] = useState<string[]>([]);

  useEffect(() => {
    if (simulationActive) {
      setAlerts((prev) => {
        const simAlerts = prev.filter((a) => a._id.startsWith('sim_'));
        return [...simAlerts, ...liveAlerts];
      });
    } else {
      setAlerts(liveAlerts);
    }
  }, [liveAlerts, simulationActive]);

  useEffect(() => {
    if (!simulationActive) return;
    const timeout = setTimeout(() => {
      const newAlert: BackendAlert = {
        _id: `sim_${Date.now()}`,
        alertGroupId: 9999,
        type: 'missile' as any,
        severity: 'critical' as any,
        region: 'Dan',
        city: 'Tel Aviv - City Center',
        cityHe: 'תל אביב - מרכז העיר',
        lat: 32.0852999,
        lon: 34.7817676,
        timestamp: new Date().toISOString(),
        description: '[SIMULATION] Rocket/missile fire',
        active: true,
        isDrill: true,
        estimatedImpact: '90s',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setAlerts((prev) => [newAlert, ...prev]);
      setNewAlertIds([newAlert._id]);
      setTimeout(() => setNewAlertIds([]), 3000);
    }, 500);
    return () => clearTimeout(timeout);
  }, [simulationActive]);

  const filtered = filter === 'active' ? alerts.filter((a) => a.active) : alerts;
  const activeCount = alerts.filter((a) => a.active).length;
  const criticalCount = alerts.filter((a) => a.severity === 'critical').length;

  return (
    <div
      className="flex flex-col lg:h-full rounded-lg overflow-hidden"
      style={{
        background: '#060a0e',
        border: '1px solid rgba(220,20,60,0.15)',
        boxShadow: '0 0 20px rgba(0,0,0,0.5)',
      }}
    >
      {/* Feed header */}
      <div
        className="px-3 py-2 shrink-0"
        style={{
          borderBottom: '1px solid rgba(220,20,60,0.15)',
          background: 'rgba(220,20,60,0.03)',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full status-blink"
              style={{ background: '#dc143c', boxShadow: '0 0 6px rgba(220,20,60,0.8)' }}
            />
            <span className="font-mono text-xs tracking-widest" style={{ color: '#dc143c' }}>
              ALERT FEED
            </span>
          </div>
          <span className="font-mono text-[9px]" style={{ color: '#4a5568' }}>
            REAL TIME
          </span>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex-1 min-w-[90px] flex items-center justify-center gap-1 py-1 rounded text-center"
            style={{ background: 'rgba(220,20,60,0.1)', border: '1px solid rgba(220,20,60,0.25)' }}
          >
            <span className="font-mono text-xs text-red-400">{activeCount}</span>
            <span className="font-mono text-[9px]" style={{ color: '#64748b' }}>ACTIVE</span>
          </div>
          <div
            className="flex-1 min-w-[90px] flex items-center justify-center gap-1 py-1 rounded text-center"
            style={{ background: 'rgba(220,20,60,0.08)', border: '1px solid rgba(220,20,60,0.2)' }}
          >
            <span className="font-mono text-xs text-red-500">{criticalCount}</span>
            <span className="font-mono text-[9px]" style={{ color: '#64748b' }}>CRITICAL</span>
          </div>
          <div
            className="flex-1 min-w-[90px] flex items-center justify-center gap-1 py-1 rounded text-center"
            style={{ background: 'rgba(10,20,30,0.5)', border: '1px solid rgba(30,40,60,0.5)' }}
          >
            <span className="font-mono text-xs text-slate-400">{alerts.length}</span>
            <span className="font-mono text-[9px]" style={{ color: '#64748b' }}>TOTAL</span>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 mt-2">
          {(['all', 'active'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="flex-1 min-h-[44px] md:min-h-0 py-2 md:py-0.5 flex items-center justify-center rounded text-[11px] md:text-[10px] font-mono transition-all"
              style={{
                background: filter === f ? 'rgba(220,20,60,0.15)' : 'transparent',
                border: `1px solid ${filter === f ? 'rgba(220,20,60,0.3)' : 'rgba(30,40,60,0.5)'}`,
                color: filter === f ? '#dc143c' : '#4a5568',
              }}
            >
              {f === 'all' ? 'ALL' : 'ACTIVE'}
            </button>
          ))}
        </div>
      </div>

      {/* Alert list */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2 md:space-y-1" style={{ scrollbarWidth: 'thin' }}>
        {filtered.map((alert) => (
          <AlertCard
            key={alert._id}
            alert={alert}
            isNew={newAlertIds.includes(alert._id)}
          />
        ))}
      </div>

      {/* Footer */}
      <div
        className="px-3 py-1.5 shrink-0"
        style={{ borderTop: '1px solid rgba(30,34,46,0.8)', background: 'rgba(220,20,60,0.02)' }}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px]" style={{ color: '#718096' }}>
            SOURCE: TZOFAR AND SELF API SERVICES
          </span>
          <span className="font-mono text-[9px]" style={{ color: '#00a86b' }}>
            ↺ LIVE
          </span>
        </div>
      </div>
    </div>
  );
}
