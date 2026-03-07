import { Activity, Navigation, Cpu, Radio, Zap, Shield } from 'lucide-react';
import { useStats } from '@/hooks/useStats';

export function StatsBar() {
  const { stats: apiStats, loading } = useStats();

  const activeCount = apiStats?.totalActive ?? 0;
  const missileCount = apiStats?.byType?.missile ?? 0;
  const droneCount = apiStats?.byType?.drone ?? 0;
  const sirenCount = apiStats?.byType?.siren ?? 0;
  const criticalCount = apiStats?.bySeverity?.critical ?? 0;
  const totalAlerts = Object.values(apiStats?.byType ?? {}).reduce((sum, n) => sum + n, 0);
  const resolvedCount = totalAlerts - activeCount;

  const stats = [
    {
      icon: <Activity size={13} />,
      label: 'ACTIVE ALERTS',
      value: activeCount,
      color: '#dc143c',
      pulse: activeCount > 0,
    },
    {
      icon: <Navigation size={13} />,
      label: 'MISSILES',
      value: missileCount,
      color: '#ff6600',
      pulse: missileCount > 0,
    },
    {
      icon: <Cpu size={13} />,
      label: 'DRONES',
      value: droneCount,
      color: '#ffd700',
      pulse: droneCount > 0,
    },
    {
      icon: <Radio size={13} />,
      label: 'ACTIVE SIRENS',
      value: sirenCount,
      color: '#ff6600',
      pulse: false,
    },
    {
      icon: <Zap size={13} />,
      label: 'CRITICAL',
      value: criticalCount,
      color: '#dc143c',
      pulse: criticalCount > 0,
    },
    {
      icon: <Shield size={13} />,
      label: 'RESOLVED',
      value: resolvedCount,
      color: '#00a86b',
      pulse: false,
    },
  ];

  return (
    <div
      className="flex items-stretch gap-px shrink-0"
      style={{
        background: '#0a0f18',
        borderBottom: '1px solid rgba(220,20,60,0.12)',
      }}
    >
      {stats.map((stat, i) => (
        <div
          key={i}
          className="flex-1 flex flex-col items-center justify-center py-2 px-2 min-w-0"
          style={{
            borderRight: i < stats.length - 1 ? '1px solid rgba(30,40,55,0.6)' : 'none',
            background: stat.pulse ? `rgba(${stat.color === '#dc143c' ? '220,20,60' : '255,102,0'},0.04)` : 'transparent',
          }}
        >
          <div
            className="flex items-center justify-center gap-1 mb-0.5"
            style={{
              color: stat.color,
              animation: stat.pulse ? 'threat-pulse 2s infinite' : 'none',
            }}
          >
            {stat.icon}
            <span
              className="font-mono tabular-nums"
              style={{ fontSize: '18px', lineHeight: 1, color: stat.color }}
            >
              {stat.value}
            </span>
          </div>
          <span
            className="font-mono text-[8px] tracking-wider text-center whitespace-nowrap overflow-hidden w-full"
            style={{ color: '#4a5568', textOverflow: 'ellipsis' }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}
