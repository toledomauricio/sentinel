import { useState, useEffect } from 'react';
import { Shield, Bell, AlertTriangle, Zap, Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/app/components/ui/sheet';
import type { Alert } from '@/types/sentinel';

interface HeaderProps {
  onSimulate: () => void;
  isSimulating: boolean;
  activeView: 'dashboard' | 'news' | 'alerts';
  onViewChange: (v: 'dashboard' | 'news' | 'alerts') => void;
  liveAlerts: Alert[];
}

export function Header({ onSimulate, isSimulating, activeView, onViewChange, liveAlerts }: HeaderProps) {
  const activeAlerts = liveAlerts.filter((a) => a.active).length;
  const criticalAlerts = liveAlerts.filter((a) => a.severity === 'critical').length;

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric' });

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      style={{
        background: 'linear-gradient(180deg, #060a0e 0%, #0a0f16 100%)',
        borderBottom: '1px solid rgba(220,20,60,0.25)',
        boxShadow: '0 2px 20px rgba(220,20,60,0.12), 0 1px 0 rgba(220,20,60,0.15)',
        zIndex: 9999,
      }}
      className="fixed top-0 left-0 right-0 h-14 flex items-center px-4 gap-4"
    >
      {/* Mobile hamburger menu */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <button
            className="md:hidden flex items-center justify-center w-11 h-11 rounded shrink-0"
            style={{
              background: 'rgba(220,20,60,0.1)',
              border: '1px solid rgba(220,20,60,0.3)',
            }}
            aria-label="Open navigation menu"
          >
            <Menu size={20} style={{ color: '#dc143c' }} />
          </button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="p-0 border-r-0"
          style={{
            background: 'linear-gradient(180deg, #060a0e 0%, #0a0f16 100%)',
            borderRight: '1px solid rgba(220,20,60,0.25)',
          }}
        >
          <SheetHeader className="px-5 pt-5 pb-3" style={{ borderBottom: '1px solid rgba(220,20,60,0.15)' }}>
            <SheetTitle
              className="font-mono text-sm tracking-[0.3em] text-white"
              style={{ textShadow: '0 0 8px rgba(220,20,60,0.5)' }}
            >
              SENTINEL
            </SheetTitle>
          </SheetHeader>

          {/* Navigation */}
          <nav className="flex flex-col gap-1 px-4 pt-4">
            <span className="font-mono text-[10px] tracking-widest px-3 pb-2" style={{ color: '#64748b' }}>
              NAVIGATION
            </span>
            {(['dashboard', 'news', 'alerts'] as const).map((view) => {
              const labels: Record<string, string> = { dashboard: 'DASHBOARD', news: 'NEWS', alerts: 'HISTORY' };
              const isActive = activeView === view;
              return (
                <button
                  key={view}
                  onClick={() => { onViewChange(view); setMobileOpen(false); }}
                  className="px-3 py-2.5 rounded text-xs tracking-widest font-mono transition-all duration-200 text-left"
                  style={{
                    color: isActive ? '#fff' : '#64748b',
                    background: isActive ? 'rgba(220,20,60,0.15)' : 'transparent',
                    border: isActive ? '1px solid rgba(220,20,60,0.4)' : '1px solid transparent',
                    textShadow: isActive ? '0 0 6px rgba(220,20,60,0.5)' : 'none',
                  }}
                >
                  {labels[view]}
                </button>
              );
            })}
          </nav>

          {/* Status indicators */}
          <div className="flex flex-col gap-3 px-4 pt-6">
            <span className="font-mono text-[10px] tracking-widest px-3 pb-1" style={{ color: '#64748b' }}>
              STATUS
            </span>

            <div
              className="flex items-center gap-2 px-3 py-2 rounded"
              style={{
                background: activeAlerts > 0 ? 'rgba(220,20,60,0.1)' : 'rgba(0,168,107,0.1)',
                border: `1px solid ${activeAlerts > 0 ? 'rgba(220,20,60,0.3)' : 'rgba(0,168,107,0.3)'}`,
              }}
            >
              <Bell
                size={12}
                className={activeAlerts > 0 ? 'status-blink' : ''}
                style={{ color: activeAlerts > 0 ? '#dc143c' : '#00a86b' }}
              />
              <span className="font-mono text-xs" style={{ color: activeAlerts > 0 ? '#dc143c' : '#00a86b' }}>
                {activeAlerts} ACTIVE
              </span>
            </div>

            {criticalAlerts > 0 && (
              <div
                className="flex items-center gap-1.5 px-3 py-2 rounded"
                style={{
                  background: 'rgba(220,20,60,0.2)',
                  border: '1px solid rgba(220,20,60,0.5)',
                  boxShadow: '0 0 8px rgba(220,20,60,0.2)',
                }}
              >
                <AlertTriangle size={11} className="status-blink" style={{ color: '#ff4444' }} />
                <span className="font-mono text-xs text-red-400">{criticalAlerts} CRITICAL</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 px-3 py-2">
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: '#00a86b', boxShadow: '0 0 4px rgba(0,168,107,0.6)' }}
              />
              <span className="font-mono text-[10px]" style={{ color: '#00a86b' }}>POLLING</span>
            </div>

            <div className="flex flex-col items-start px-3 pt-2">
              <span className="font-mono text-xs text-white">{timeStr}</span>
              <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>{dateStr} UTC+3</span>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Logo */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div
          className="relative flex items-center justify-center w-8 h-8 rounded"
          style={{
            background: 'linear-gradient(135deg, #8b0000 0%, #dc143c 100%)',
            boxShadow: '0 0 12px rgba(220,20,60,0.6)',
          }}
        >
          <Shield size={16} className="text-white" />
          <span
            className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 status-blink"
            style={{ boxShadow: '0 0 6px rgba(220,20,60,0.8)' }}
          />
        </div>
        <div>
          <div
            className="font-mono text-sm tracking-[0.3em] text-white"
            style={{ textShadow: '0 0 8px rgba(220,20,60,0.5)' }}
          >
            SENTINEL
          </div>
          <div className="font-mono text-[9px] tracking-widest" style={{ color: '#dc143c' }}>
            ALERT SYSTEM
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="hidden md:flex items-center gap-1 ml-4">
        {(['dashboard', 'news', 'alerts'] as const).map((view) => {
          const labels: Record<string, string> = { dashboard: 'DASHBOARD', news: 'NEWS', alerts: 'HISTORY' };
          const isActive = activeView === view;
          return (
            <button
              key={view}
              onClick={() => onViewChange(view)}
              className="px-3 py-1 rounded text-xs tracking-widest font-mono transition-all duration-200"
              style={{
                color: isActive ? '#fff' : '#64748b',
                background: isActive ? 'rgba(220,20,60,0.15)' : 'transparent',
                border: isActive ? '1px solid rgba(220,20,60,0.4)' : '1px solid transparent',
                textShadow: isActive ? '0 0 6px rgba(220,20,60,0.5)' : 'none',
              }}
            >
              {labels[view]}
            </button>
          );
        })}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Stats */}
      <div className="hidden sm:flex items-center gap-3">
        {/* Active alerts */}
        <div
          className="flex items-center gap-2 px-3 py-1 rounded"
          style={{
            background: activeAlerts > 0 ? 'rgba(220,20,60,0.1)' : 'rgba(0,168,107,0.1)',
            border: `1px solid ${activeAlerts > 0 ? 'rgba(220,20,60,0.3)' : 'rgba(0,168,107,0.3)'}`,
          }}
        >
          <Bell
            size={12}
            className={activeAlerts > 0 ? 'status-blink' : ''}
            style={{ color: activeAlerts > 0 ? '#dc143c' : '#00a86b' }}
          />
          <span
            className="font-mono text-xs"
            style={{ color: activeAlerts > 0 ? '#dc143c' : '#00a86b' }}
          >
            {activeAlerts} ACTIVE
          </span>
        </div>

        {/* Critical count */}
        {criticalAlerts > 0 && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded"
            style={{
              background: 'rgba(220,20,60,0.2)',
              border: '1px solid rgba(220,20,60,0.5)',
              boxShadow: '0 0 8px rgba(220,20,60,0.2)',
            }}
          >
            <AlertTriangle size={11} className="status-blink" style={{ color: '#ff4444' }} />
            <span className="font-mono text-xs text-red-400">{criticalAlerts} CRITICAL</span>
          </div>
        )}

        {/* Time */}
        <div className="hidden lg:flex flex-col items-end">
          <span className="font-mono text-xs text-white">{timeStr}</span>
          <span className="font-mono text-[10px]" style={{ color: '#4a5568' }}>{dateStr} UTC+3</span>
        </div>

        {/* Polling status */}
        <div className="flex items-center gap-1.5 px-2 py-1">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: '#00a86b', boxShadow: '0 0 4px rgba(0,168,107,0.6)' }}
          />
          <span className="font-mono text-[10px]" style={{ color: '#00a86b' }}>POLLING</span>
        </div>
      </div>

      {/* Simulate button */}
      <button
        onClick={onSimulate}
        disabled={isSimulating}
        className="flex items-center gap-2 px-3 md:px-4 py-2 rounded text-xs font-mono tracking-wider transition-all duration-200 shrink-0"
        style={{
          background: isSimulating
            ? 'rgba(139,0,0,0.4)'
            : 'linear-gradient(135deg, #8b0000 0%, #dc143c 100%)',
          border: isSimulating ? '1px solid rgba(220,20,60,0.3)' : '1px solid rgba(220,20,60,0.6)',
          color: isSimulating ? 'rgba(255,255,255,0.5)' : '#fff',
          boxShadow: isSimulating ? 'none' : '0 0 16px rgba(220,20,60,0.4)',
          letterSpacing: '0.1em',
        }}
      >
        <Zap size={13} className={isSimulating ? 'status-blink' : ''} />
        {isSimulating ? 'SIMULATING...' : <><span className="hidden md:inline">SIMULATE ALERT</span><span className="md:hidden">SIMULATE</span></>}
      </button>
    </header>
  );
}
