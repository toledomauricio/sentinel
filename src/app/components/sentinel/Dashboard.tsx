import { useState, useMemo, lazy, Suspense } from 'react';
import { Header } from './Header';
const TacticalMap = lazy(() => import('./TacticalMap').then((m) => ({ default: m.TacticalMap })));
import { AlertFeed } from './AlertFeed';
import { StatsBar } from './StatsBar';
import { SimulationOverlay } from './SimulationOverlay';
import { RealAlertBanner } from './RealAlertBanner';
import { AlertsHistoryView } from './AlertsHistoryView';
import { NewsSection } from './NewsSection';
import { FilterBar } from './FilterBar';
import { useAlerts } from '@/hooks/useAlerts';
import { useHealth } from '@/hooks/useHealth';
import { useNews } from '@/hooks/useNews';
import { useAlertFilters } from '@/hooks/useAlertFilters';
import { applyAlertFilters } from '@/utils/filters';

const APP_VERSION = __APP_VERSION__;

export function Dashboard() {
  const [activeView, setActiveView] = useState<'dashboard' | 'news' | 'alerts'>('dashboard');
  const [isSimulating, setIsSimulating] = useState(false);

  const { liveAlerts, loading: alertsLoading } = useAlerts();
  const health = useHealth();
  const { articles, loading: newsLoading } = useNews();
  const { filters, toggleType, toggleSeverity, setStatus, resetFilters, activeFilterCount } = useAlertFilters();

  const filteredAlerts = useMemo(
    () => applyAlertFilters(liveAlerts, filters),
    [liveAlerts, filters]
  );

  const handleSimulate = () => {
    if (isSimulating) {
      setIsSimulating(false);
      return;
    }
    setIsSimulating(true);
  };

  const handleDismissSimulation = () => {
    setIsSimulating(false);
  };

  return (
    <div
      className="flex flex-col h-dvh"
      style={{
        background: '#060a0e',
        position: 'relative',
      }}
    >
      {/* Simulation overlay */}
      <SimulationOverlay active={isSimulating} onDismiss={handleDismissSimulation} />

      {/* Real alert banner (only when not simulating) */}
      {!isSimulating && <RealAlertBanner liveAlerts={liveAlerts} />}

      {/* Fixed header */}
      <Header
        onSimulate={handleSimulate}
        isSimulating={isSimulating}
        activeView={activeView}
        onViewChange={setActiveView}
        liveAlerts={liveAlerts}
      />

      {/* Content below header */}
      <div className="flex flex-col flex-1 min-h-0 pt-14">
        {/* Stats bar */}
        <StatsBar />

        {/* Filter bar (dashboard view only) */}
        {activeView === 'dashboard' && (
          <FilterBar
            filters={filters}
            activeFilterCount={activeFilterCount}
            onToggleType={toggleType}
            onToggleSeverity={toggleSeverity}
            onSetStatus={setStatus}
            onReset={resetFilters}
          />
        )}

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-h-0">
          {activeView === 'dashboard' && (
            <div
              className="flex flex-col lg:flex-row gap-2 lg:gap-0 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden"
            >
              {/* Map area */}
              <div className="h-[55vh] shrink-0 lg:h-auto lg:flex-1 p-3 min-h-[250px] lg:min-h-[400px]">
                <Suspense fallback={
                  <div className="w-full h-full rounded-lg flex items-center justify-center"
                    style={{ background: '#0a0f14', border: '1px solid rgba(30,40,55,0.6)' }}>
                    <span className="font-mono text-[11px] tracking-wider" style={{ color: '#4a5568' }}>
                      LOADING MAP...
                    </span>
                  </div>
                }>
                  <TacticalMap isSimulating={isSimulating} liveAlerts={filteredAlerts} />
                </Suspense>
              </div>

              {/* Alert feed sidebar */}
              <div
                className="w-full lg:w-80 xl:w-96 shrink-0 p-3 pt-0 lg:pt-3 lg:pl-0 min-h-[250px] lg:min-h-[300px]"
              >
                <AlertFeed simulationActive={isSimulating} liveAlerts={filteredAlerts} loading={alertsLoading} />
              </div>
            </div>
          )}

          {/* News tab disabled — no API endpoint yet */}

          {activeView === 'news' && (
            <div className="flex-1 min-h-0 overflow-y-auto">
              <NewsSection articles={articles} loading={newsLoading} />
            </div>
          )}

          {activeView === 'alerts' && (
            <div className="flex-1 min-h-0 overflow-y-auto">
              <AlertsHistoryView />
            </div>
          )}
        </div>
      </div>

      {/* Bottom status bar */}
      <div
        className="shrink-0 flex items-center justify-between px-4 py-1"
        style={{
          borderTop: '1px solid rgba(30,40,55,0.6)',
          background: '#040810',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-[9px]" style={{ color: '#64748b' }}>SENTINEL v{APP_VERSION}</span>
          <span className="font-mono text-[9px]" style={{ color: '#64748b' }}>|</span>
          <span className="font-mono text-[9px]" style={{ color: '#64748b' }}>SOURCE: TZOFAR AND SELF API SERVICES</span>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="font-mono text-[9px]"
            style={{ color: '#4a5568' }}
          >
            LATENCY: {health.latencyMs !== null ? `${health.latencyMs}ms` : '—'}
          </span>
          <span
            className="font-mono text-[9px]"
            style={{ color: health.status === 'ok' ? '#00a86b' : '#dc143c' }}
          >
            {health.status === 'ok' ? '● SYSTEM OPERATIONAL' : '● SYSTEM OFFLINE'}
          </span>
        </div>
      </div>
    </div>
  );
}
