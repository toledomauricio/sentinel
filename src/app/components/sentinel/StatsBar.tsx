import { Activity, Navigation, Cpu, Zap, Shield } from 'lucide-react';
import { useStats } from '@/hooks/useStats';

export function StatsBar() {
  const { stats: apiStats, loading } = useStats();

  const activeCount = apiStats?.totalActive ?? 0;
  const missileCount = apiStats?.byType?.missile ?? 0;
  const droneCount = apiStats?.byType?.drone ?? 0;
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
      className="grid grid-cols-3 md:grid-cols-5 gap-px shrink-0"
      style={{
        background: '#0a0f18',
        borderBottom: '1px solid rgba(220,20,60,0.12)',
      }}
    >
      {stats.map((stat, i) => (
        <div
          key={i}
          className={`flex flex-col items-center justify-center py-1.5 px-1 md:py-2 md:px-2 min-w-0${
            i >= 3 ? ' col-span-1' : ''
          }`}
          style={{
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
              className="font-mono tabular-nums text-sm md:text-[18px] leading-none"
              style={{ color: stat.color }}
            >
              {stat.value}
            </span>
          </div>
          <span
            className="font-mono text-[7px] md:text-[8px] tracking-wider text-center whitespace-nowrap overflow-hidden w-full"
            style={{ color: '#4a5568', textOverflow: 'ellipsis' }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}
