import {
  Navigation,
  Cpu,
  Radio,
  AlertTriangle,
  Users,
  X,
} from 'lucide-react';
import type { AlertFilters } from '@/types/sentinel';
import { ThreatType, SeverityLevel } from '@/types/sentinel';

const THREAT_TYPES = [
  { value: ThreatType.MISSILE, label: 'MISSILE', icon: Navigation },
  { value: ThreatType.DRONE, label: 'DRONE', icon: Cpu },
  { value: ThreatType.SIREN, label: 'SIREN', icon: Radio },
  { value: ThreatType.GROUND, label: 'GROUND', icon: Users },
  { value: ThreatType.CHEMICAL, label: 'CHEMICAL', icon: AlertTriangle },
] as const;

const SEVERITIES = [
  { value: SeverityLevel.CRITICAL, label: 'CRITICAL', color: '#dc143c' },
  { value: SeverityLevel.HIGH, label: 'HIGH', color: '#ff6600' },
  { value: SeverityLevel.MODERATE, label: 'MODERATE', color: '#ffd700' },
  { value: SeverityLevel.LOW, label: 'LOW', color: '#7dd3c8' },
] as const;

const STATUS_OPTIONS = [
  { value: 'all' as const, label: 'ALL' },
  { value: 'active' as const, label: 'ACTIVE' },
  { value: 'resolved' as const, label: 'RESOLVED' },
];

interface FilterBarProps {
  filters: AlertFilters;
  activeFilterCount: number;
  onToggleType: (type: ThreatType) => void;
  onToggleSeverity: (severity: SeverityLevel) => void;
  onSetStatus: (status: AlertFilters['status']) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  activeFilterCount,
  onToggleType,
  onToggleSeverity,
  onSetStatus,
  onReset,
}: FilterBarProps) {
  return (
    <div
      className="shrink-0 px-4 py-2 flex flex-wrap items-center gap-2 overflow-x-auto"
      style={{
        borderBottom: '1px solid rgba(30,40,55,0.6)',
        background: 'rgba(10,15,25,0.4)',
      }}
    >
      {/* Type chips */}
      <span className="font-mono text-[9px] tracking-wider shrink-0" style={{ color: '#4a5568' }}>
        TYPE
      </span>
      {THREAT_TYPES.map((t) => {
        const active = filters.types.includes(t.value);
        return (
          <button
            key={t.value}
            onClick={() => onToggleType(t.value)}
            className="flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-all"
            style={{
              background: active ? 'rgba(220,20,60,0.15)' : 'transparent',
              border: `1px solid ${active ? 'rgba(220,20,60,0.35)' : 'rgba(30,40,55,0.5)'}`,
              color: active ? '#dc143c' : '#4a5568',
            }}
          >
            <t.icon size={10} />
            {t.label}
          </button>
        );
      })}

      <span className="font-mono text-[9px]" style={{ color: 'rgba(30,40,55,0.8)' }}>|</span>

      {/* Severity chips */}
      <span className="font-mono text-[9px] tracking-wider shrink-0" style={{ color: '#4a5568' }}>
        SEV
      </span>
      {SEVERITIES.map((s) => {
        const active = filters.severities.includes(s.value);
        return (
          <button
            key={s.value}
            onClick={() => onToggleSeverity(s.value)}
            className="px-2 py-0.5 rounded font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-all"
            style={{
              background: active ? `${s.color}22` : 'transparent',
              border: `1px solid ${active ? `${s.color}55` : 'rgba(30,40,55,0.5)'}`,
              color: active ? s.color : '#4a5568',
              boxShadow: active ? `0 0 6px ${s.color}33` : 'none',
            }}
          >
            {s.label}
          </button>
        );
      })}

      <span className="font-mono text-[9px]" style={{ color: 'rgba(30,40,55,0.8)' }}>|</span>

      {/* Status toggle */}
      <span className="font-mono text-[9px] tracking-wider shrink-0" style={{ color: '#4a5568' }}>
        STATUS
      </span>
      {STATUS_OPTIONS.map((opt) => {
        const active = filters.status === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onSetStatus(opt.value)}
            className="px-2 py-0.5 rounded font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-all"
            style={{
              background: active ? 'rgba(220,20,60,0.15)' : 'transparent',
              border: `1px solid ${active ? 'rgba(220,20,60,0.35)' : 'rgba(30,40,55,0.5)'}`,
              color: active ? '#dc143c' : '#4a5568',
            }}
          >
            {opt.label}
          </button>
        );
      })}

      {/* Clear button */}
      {activeFilterCount > 0 && (
        <button
          onClick={onReset}
          className="flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] tracking-wider transition-all ml-auto"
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
  );
}
