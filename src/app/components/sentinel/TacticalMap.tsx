import { useEffect, useRef, useMemo, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMapState } from '@/hooks/useMapState';
import { useIsMobile } from '@/app/components/ui/use-mobile';
import type { Alert, MapCityState } from '@/types/sentinel';

const ISRAEL_CENTER: L.LatLngExpression = [31.5, 34.8];
const DEFAULT_ZOOM = 7.5;
const ISRAEL_BOUNDS = L.latLngBounds([28, 33], [34.5, 37]);

const EXPAND_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
const COLLAPSE_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;

const FULLSCREEN_API_AVAILABLE = !!(
  document.documentElement.requestFullscreen ||
  (document.documentElement as any).webkitRequestFullscreen
);

function isValidIsraelCoord(lat: number, lon: number): boolean {
  return lat >= 29 && lat <= 34 && lon >= 33.5 && lon <= 36.5;
}

const SIMULATED_CITIES = [
  { name: 'Tel Aviv - City Center', he: 'תל אביב - מרכז העיר', lat: 32.0852999, lng: 34.7817676, zone: 'Dan', countdown: 90, primary: true },
  { name: 'Rishon LeZion - East', he: 'ראשון לציון - מזרח', lat: 31.9730015, lng: 34.7925013, zone: 'HaShfela', countdown: 90 },
  { name: 'Petach Tikva', he: 'פתח תקווה', lat: 32.084041, lng: 34.887762, zone: 'Dan', countdown: 90 },
  { name: 'Ashdod - Alef, Bet, Dalet, Heh', he: 'אשדוד - א,ב,ד,ה', lat: 31.804381, lng: 34.655314, zone: 'Lachish', countdown: 45 },
  { name: 'Netanya - East', he: 'נתניה - מזרח', lat: 32.321458, lng: 34.853196, zone: 'Sharon', countdown: 90 },
];

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#dc143c',
  high: '#ff6600',
  moderate: '#ffd700',
  low: '#7dd3c8',
};

function getHighestSeverity(cityState: MapCityState): string | null {
  if (!cityState.hasActiveAlert || cityState.alerts.length === 0) return null;
  const order = ['critical', 'high', 'moderate', 'low'];
  for (const sev of order) {
    if (cityState.alerts.some((a) => a.severity === sev && a.active)) return sev;
  }
  return cityState.alerts[0]?.severity ?? null;
}

function buildPopupContent(cs: MapCityState): string {
  const severity = getHighestSeverity(cs);
  const color = severity ? SEVERITY_COLORS[severity] ?? '#7dd3c8' : '#7dd3c8';
  const activeAlerts = cs.alerts.filter((a) => a.active);

  if (!cs.hasActiveAlert) {
    return `
      <div style="font-family:'JetBrains Mono',monospace;color:#e2e8f0;padding:4px">
        <div style="font-size:13px;font-weight:600;margin-bottom:3px">${cs.city.name.en}</div>
        <div style="font-size:10px;color:#64748b;margin-bottom:2px">${cs.city.name.he} · ${cs.city.zone}</div>
        <div style="font-size:10px;color:#4a5568;margin-bottom:6px">Shelter: ${cs.city.countdown}s</div>
        <div style="font-size:10px;color:#00a86b">✓ No active alerts</div>
      </div>`;
  }

  const alertsHTML = activeAlerts
    .slice(0, 3)
    .map(
      (a) => `
      <div style="margin-bottom:6px">
        <div style="display:flex;gap:6px;align-items:center">
          <span style="color:${SEVERITY_COLORS[a.severity] ?? '#7dd3c8'};font-weight:700;text-transform:uppercase;letter-spacing:0.05em;font-size:10px">${a.type}</span>
          <span style="font-size:9px;padding:1px 4px;border-radius:2px;background:${SEVERITY_COLORS[a.severity]}20;color:${SEVERITY_COLORS[a.severity]};border:1px solid ${SEVERITY_COLORS[a.severity]}40">${a.severity.toUpperCase()}</span>
        </div>
        <div style="font-size:10px;color:#94a3b8;margin-top:2px">${a.description.slice(0, 100)}${a.description.length > 100 ? '...' : ''}</div>
        ${a.estimatedImpact ? `<div style="font-size:9px;color:#ff6600;margin-top:2px">ETA: ${a.estimatedImpact}</div>` : ''}
      </div>`,
    )
    .join('');

  const moreCount = activeAlerts.length - 3;

  return `
    <div style="font-family:'JetBrains Mono',monospace;color:#e2e8f0;padding:4px">
      <div style="font-size:13px;font-weight:700;margin-bottom:3px;color:${color}">${cs.city.name.en}</div>
      <div style="font-size:10px;color:#64748b;margin-bottom:2px">${cs.city.name.he} · ${cs.city.zone}</div>
      <div style="font-size:10px;color:#4a5568;margin-bottom:8px">Shelter: ${cs.city.countdown}s</div>
      <div style="border-top:1px solid ${color}40;padding-top:6px">
        ${alertsHTML}
        ${moreCount > 0 ? `<div style="font-size:9px;color:#4a5568">+${moreCount} more alert(s)</div>` : ''}
      </div>
    </div>`;
}

interface TacticalMapProps {
  isSimulating?: boolean;
  liveAlerts?: Alert[];
}

export function TacticalMap({ isSimulating, liveAlerts = [] }: TacticalMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapAreaRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerMapRef = useRef<Map<string, { marker: L.CircleMarker | L.Marker; severity: string | null }>>(new Map());
  const liveMarkersRef = useRef<L.Marker[]>([]);
  const simMarkersRef = useRef<L.Marker[]>([]);
  const prevAlertIdsRef = useRef<Set<string>>(new Set());
  const wasSimulatingRef = useRef(false);
  const fullscreenBtnRef = useRef<HTMLElement | null>(null);
  const prevLiveFingerprintRef = useRef<string>('');
  const { mapState, loading, error } = useMapState();
  const isMobile = useIsMobile();

  const isFullscreen = useCallback((): boolean => {
    return !!(document.fullscreenElement || (document as any).webkitFullscreenElement);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const target = mapAreaRef.current;
    if (!target) return;

    if (isFullscreen()) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      }
    } else if (FULLSCREEN_API_AVAILABLE) {
      if (target.requestFullscreen) {
        target.requestFullscreen();
      } else if ((target as any).webkitRequestFullscreen) {
        (target as any).webkitRequestFullscreen();
      }
    } else {
      // CSS fallback for browsers without Fullscreen API (e.g. iOS Safari)
      target.classList.toggle('sentinel-fullscreen-fallback');
      setTimeout(() => mapRef.current?.invalidateSize(), 100);
      if (fullscreenBtnRef.current) {
        fullscreenBtnRef.current.innerHTML = target.classList.contains('sentinel-fullscreen-fallback')
          ? COLLAPSE_ICON : EXPAND_ICON;
      }
    }
  }, [isFullscreen]);

  const activeAlertCount = useMemo(() => {
    const fromMap = mapState.filter((cs) => cs.hasActiveAlert).length;
    const fromLive = liveAlerts.filter((a) => a.active).length;
    return Math.max(fromMap, fromLive);
  }, [mapState, liveAlerts]);

  // Initialize Leaflet map — deferred until container has real dimensions
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let map: L.Map | null = null;
    let resizeOb: ResizeObserver | null = null;

    function createMap() {
      if (map || mapRef.current) return;

      map = L.map(container, {
        center: ISRAEL_CENTER,
        zoom: DEFAULT_ZOOM,
        minZoom: 7,
        maxZoom: 14,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Custom fullscreen control
      const FullscreenControl = L.Control.extend({
        options: { position: 'bottomright' as L.ControlPosition },
        onAdd() {
          const container = L.DomUtil.create('div', 'leaflet-control-fullscreen leaflet-bar leaflet-control');
          const btn = L.DomUtil.create('a', '', container) as HTMLAnchorElement;
          btn.innerHTML = EXPAND_ICON;
          btn.title = 'Toggle fullscreen';
          btn.href = '#';
          btn.role = 'button';
          btn.setAttribute('aria-label', 'Toggle fullscreen');
          fullscreenBtnRef.current = btn;

          L.DomEvent.disableClickPropagation(container);
          L.DomEvent.on(btn, 'click', (e) => {
            L.DomEvent.preventDefault(e);
            toggleFullscreen();
          });

          return container;
        },
      });
      new FullscreenControl().addTo(map);

      mapRef.current = map;
    }

    // Wait for container to have dimensions, then create the map
    resizeOb = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;

      if (rect.width > 0 && rect.height > 0 && !mapRef.current) {
        createMap();
      }

      if (mapRef.current) {
        const center = mapRef.current.getCenter();
        const zoom = mapRef.current.getZoom();
        mapRef.current.invalidateSize({ animate: false });
        mapRef.current.setView(center, zoom, { animate: false });
      }
    });
    resizeOb.observe(container);

    if (container.clientWidth > 0 && container.clientHeight > 0) {
      createMap();
    }

    return () => {
      resizeOb?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      map = null;
    };
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      const isFull = !!(document.fullscreenElement || (document as any).webkitFullscreenElement);
      if (fullscreenBtnRef.current) {
        fullscreenBtnRef.current.innerHTML = isFull ? COLLAPSE_ICON : EXPAND_ICON;
      }
      setTimeout(() => mapRef.current?.invalidateSize(), 100);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const mobileScale = isMobile ? 1.5 : 1;
    const currentKeys = new Set<string>();

    mapState.forEach((cs) => {
      const key = cs.city.name?.he ?? cs.city._id;
      currentKeys.add(key);

      const severity = getHighestSeverity(cs);
      const isActive = cs.hasActiveAlert;
      const existing = markerMapRef.current.get(key);

      // Skip if marker exists and severity hasn't changed
      if (existing && existing.severity === (isActive ? severity : null)) {
        return;
      }

      // Remove stale marker if severity changed
      if (existing) {
        existing.marker.remove();
        markerMapRef.current.delete(key);
      }

      const color = isActive && severity ? SEVERITY_COLORS[severity] : '#7dd3c8';

      if (isActive && severity) {
        const baseSize = severity === 'critical' ? 16 : severity === 'high' ? 13 : 10;
        const basePulseSize = severity === 'critical' ? 40 : severity === 'high' ? 32 : 24;
        const size = Math.round(baseSize * mobileScale);
        const pulseSize = Math.round(basePulseSize * mobileScale);
        const speed = severity === 'critical' ? '1s' : severity === 'high' ? '1.5s' : '2s';

        const icon = L.divIcon({
          className: '',
          iconSize: [pulseSize, pulseSize],
          iconAnchor: [pulseSize / 2, pulseSize / 2],
          popupAnchor: [0, -pulseSize / 2],
          html: `
            <div style="position:relative;width:${pulseSize}px;height:${pulseSize}px;display:flex;align-items:center;justify-content:center">
              <div class="sentinel-pulse" style="
                position:absolute;
                width:${pulseSize}px;height:${pulseSize}px;
                border-radius:50%;
                background:${color};
                opacity:0;
                animation:sentinel-pulse-ring ${speed} ease-out infinite;
              "></div>
              <div style="
                width:${size}px;height:${size}px;
                border-radius:50%;
                background:${color};
                opacity:0.95;
                box-shadow:0 0 ${size}px ${color}, 0 0 ${size * 2}px ${color}40;
                position:relative;z-index:1;
              "></div>
            </div>`,
        });

        const marker = L.marker([cs.city.lat, cs.city.lng], { icon }).addTo(map);
        marker.bindPopup(buildPopupContent(cs), {
          className: 'sentinel-popup',
          maxWidth: 280,
          offset: L.point(0, -5),
        });
        markerMapRef.current.set(key, { marker, severity });
      } else {
        const marker = L.circleMarker([cs.city.lat, cs.city.lng], {
          radius: isMobile ? 7 : 3.5,
          color: '#7dd3c8',
          weight: 0.5,
          fillColor: '#7dd3c8',
          fillOpacity: 0.7,
        }).addTo(map);

        marker.bindPopup(buildPopupContent(cs), {
          className: 'sentinel-popup',
          maxWidth: 280,
          offset: L.point(0, -5),
        });
        markerMapRef.current.set(key, { marker, severity: null });
      }
    });

    // Remove markers for cities no longer in state
    for (const [key, entry] of markerMapRef.current) {
      if (!currentKeys.has(key)) {
        entry.marker.remove();
        markerMapRef.current.delete(key);
      }
    }
  }, [mapState, isMobile]);

  // No automatic fly-to for live alerts — map stays at Israel center,
  // markers and banner show alert info. User is free to navigate.

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (isSimulating) {
      liveMarkersRef.current.forEach((m) => m.remove());
      liveMarkersRef.current = [];
      prevLiveFingerprintRef.current = '';
      return;
    }

    // Fingerprint active alerts to skip if unchanged
    const activeAlerts = liveAlerts.filter((a) => a.active && a.lat && a.lon);
    const fingerprint = activeAlerts.map((a) => `${a._id}:${a.severity}`).join('|');
    if (fingerprint === prevLiveFingerprintRef.current) return;
    prevLiveFingerprintRef.current = fingerprint;

    liveMarkersRef.current.forEach((m) => m.remove());
    liveMarkersRef.current = [];

    const activeCityCoords = new Set(
      mapState.filter((cs) => cs.hasActiveAlert).map((cs) => `${cs.city.lat.toFixed(3)},${cs.city.lng.toFixed(3)}`)
    );

    activeAlerts.forEach((alert) => {
      const lat = alert.lat;
      const lng = alert.lon ?? alert.lng;
      const coordKey = `${lat.toFixed(3)},${lng.toFixed(3)}`;

      if (activeCityCoords.has(coordKey)) return;

      const severity = alert.severity ?? 'moderate';
      const color = SEVERITY_COLORS[severity] ?? '#ffd700';
      const size = severity === 'critical' ? 16 : severity === 'high' ? 13 : 10;
      const pulseSize = severity === 'critical' ? 40 : severity === 'high' ? 32 : 24;
      const speed = severity === 'critical' ? '1s' : severity === 'high' ? '1.5s' : '2s';

      const icon = L.divIcon({
        className: '',
        iconSize: [pulseSize, pulseSize],
        iconAnchor: [pulseSize / 2, pulseSize / 2],
        popupAnchor: [0, -pulseSize / 2],
        html: `
          <div style="position:relative;width:${pulseSize}px;height:${pulseSize}px;display:flex;align-items:center;justify-content:center">
            <div class="sentinel-pulse" style="
              position:absolute;
              width:${pulseSize}px;height:${pulseSize}px;
              border-radius:50%;
              background:${color};
              opacity:0;
              animation:sentinel-pulse-ring ${speed} ease-out infinite;
            "></div>
            <div style="
              width:${size}px;height:${size}px;
              border-radius:50%;
              background:${color};
              opacity:0.95;
              box-shadow:0 0 ${size}px ${color}, 0 0 ${size * 2}px ${color}40;
              position:relative;z-index:1;
            "></div>
          </div>`,
      });

      const popupContent = `
        <div style="font-family:'JetBrains Mono',monospace;color:#e2e8f0;padding:4px">
          <div style="font-size:13px;font-weight:700;margin-bottom:3px;color:${color}">${alert.city}</div>
          <div style="font-size:10px;color:#64748b;margin-bottom:2px">${alert.cityHe ?? ''} · ${alert.region ?? ''}</div>
          <div style="border-top:1px solid ${color}40;padding-top:6px;margin-top:4px">
            <div style="display:flex;gap:6px;align-items:center">
              <span style="color:${color};font-weight:700;text-transform:uppercase;letter-spacing:0.05em;font-size:10px">${alert.type}</span>
              <span style="font-size:9px;padding:1px 4px;border-radius:2px;background:${color}20;color:${color};border:1px solid ${color}40">${severity.toUpperCase()}</span>
            </div>
            <div style="font-size:10px;color:#94a3b8;margin-top:2px">${alert.description ?? ''}</div>
            ${alert.estimatedImpact ? `<div style="font-size:9px;color:#ff6600;margin-top:2px">ETA: ${alert.estimatedImpact}</div>` : ''}
          </div>
        </div>`;

      const marker = L.marker([lat, lng], { icon }).addTo(map);
      marker.bindPopup(popupContent, {
        className: 'sentinel-popup',
        maxWidth: 280,
        offset: L.point(0, -5),
      });
      liveMarkersRef.current.push(marker);
    });
  }, [liveAlerts, mapState, isSimulating]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    simMarkersRef.current.forEach((m) => m.remove());
    simMarkersRef.current = [];

    if (isSimulating) {
      const color = SEVERITY_COLORS.critical;
      const size = 16;
      const pulseSize = 40;
      const speed = '1s';

      SIMULATED_CITIES.forEach((city, idx) => {
        const icon = L.divIcon({
          className: '',
          iconSize: [pulseSize, pulseSize],
          iconAnchor: [pulseSize / 2, pulseSize / 2],
          popupAnchor: [0, -pulseSize / 2],
          html: `
            <div style="position:relative;width:${pulseSize}px;height:${pulseSize}px;display:flex;align-items:center;justify-content:center">
              <div class="sentinel-pulse" style="
                position:absolute;
                width:${pulseSize}px;height:${pulseSize}px;
                border-radius:50%;
                background:${color};
                opacity:0;
                animation:sentinel-pulse-ring ${speed} ease-out infinite;
                animation-delay:${idx * 0.2}s;
              "></div>
              <div style="
                width:${size}px;height:${size}px;
                border-radius:50%;
                background:${color};
                opacity:0.95;
                box-shadow:0 0 ${size}px ${color}, 0 0 ${size * 2}px ${color}40;
                position:relative;z-index:1;
              "></div>
            </div>`,
        });

        const popupContent = `
          <div style="font-family:'JetBrains Mono',monospace;color:#e2e8f0;padding:4px">
            <div style="font-size:13px;font-weight:700;margin-bottom:3px;color:${color}">${city.name}</div>
            <div style="font-size:10px;color:#64748b;margin-bottom:2px">${city.he} · ${city.zone}</div>
            <div style="font-size:10px;color:#4a5568;margin-bottom:8px">Shelter: ${city.countdown}s</div>
            <div style="border-top:1px solid ${color}40;padding-top:6px">
              <div style="margin-bottom:4px">
                <div style="display:flex;gap:6px;align-items:center">
                  <span style="color:${color};font-weight:700;text-transform:uppercase;letter-spacing:0.05em;font-size:10px">Missile</span>
                  <span style="font-size:9px;padding:1px 4px;border-radius:2px;background:${color}20;color:${color};border:1px solid ${color}40">CRITICAL</span>
                  <span style="font-size:8px;padding:1px 3px;border-radius:2px;background:#ffd70030;color:#ffd700;border:1px solid #ffd70050;margin-left:auto">⚡ SIMULATION</span>
                </div>
                <div style="font-size:10px;color:#94a3b8;margin-top:2px">Rocket/missile fire</div>
              </div>
            </div>
          </div>`;

        const marker = L.marker([city.lat, city.lng], { icon }).addTo(map);
        marker.bindPopup(popupContent, {
          className: 'sentinel-popup',
          maxWidth: 280,
          offset: L.point(0, -5),
        });
        simMarkersRef.current.push(marker);

        if (city.primary) {
          setTimeout(() => marker.openPopup(), 1200);
        }
      });

      map.setView([32.05, 34.78], 9);
      wasSimulatingRef.current = true;
    } else if (wasSimulatingRef.current) {
      wasSimulatingRef.current = false;
      map.setView(ISRAEL_CENTER, DEFAULT_ZOOM);
    }
  }, [isSimulating]);

  return (
    <div
      className="flex flex-col h-full rounded-lg overflow-hidden isolate"
      style={{
        background: '#060a0e',
        border: isSimulating ? '1px solid rgba(220,20,60,0.5)' : '1px solid rgba(220,20,60,0.15)',
        boxShadow: isSimulating ? '0 0 30px rgba(220,20,60,0.3)' : '0 0 20px rgba(0,0,0,0.5)',
      }}
    >
      {/* Map header */}
      <div
        className="px-3 py-2 shrink-0 flex items-center justify-between"
        style={{ borderBottom: '1px solid rgba(220,20,60,0.15)', background: 'rgba(220,20,60,0.03)' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: activeAlertCount > 0 ? '#dc143c' : '#00a86b',
              boxShadow: `0 0 6px ${activeAlertCount > 0 ? 'rgba(220,20,60,0.8)' : 'rgba(0,168,107,0.8)'}`,
              animation: activeAlertCount > 0 ? 'status-blink 1s infinite' : 'none',
            }}
          />
          <span className="font-mono text-xs tracking-widest" style={{ color: '#dc143c' }}>
            TACTICAL MAP
          </span>
        </div>
        <div className="flex items-center gap-3">
          {loading && (
            <span className="font-mono text-[9px]" style={{ color: '#ffd700' }}>LOADING...</span>
          )}
          {error && (
            <span className="font-mono text-[9px]" style={{ color: '#dc143c' }}>ERROR</span>
          )}
          <span className="font-mono text-[9px]" style={{ color: '#4a5568' }}>
            {mapState.length} CITIES · {activeAlertCount} ALERTS
          </span>
        </div>
      </div>

      {/* Map container */}
      <div ref={mapAreaRef} className="flex-1 relative overflow-hidden" style={{ minHeight: 0, background: '#060a0e' }}>
        <div
          ref={mapContainerRef}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />

        {/* Scanline overlay for tactical feel */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
            zIndex: 1000,
          }}
        />
      </div>

      {/* Legend */}
      <div
        className={`flex items-center px-3 shrink-0 flex-wrap ${isMobile ? 'gap-3 py-2.5' : 'gap-4 py-1.5'}`}
        style={{ borderTop: '1px solid rgba(220,20,60,0.1)', background: 'rgba(220,20,60,0.02)' }}
      >
        <span className="font-mono text-[9px] tracking-widest" style={{ color: '#4a5568' }}>LEGEND:</span>
        {[
          { color: '#dc143c', label: 'CRITICAL' },
          { color: '#ff6600', label: 'HIGH' },
          { color: '#ffd700', label: 'MODERATE' },
          { color: '#7dd3c8', label: 'LOW' },
          { color: '#4a5568', label: 'NO ALERT' },
        ].map((item) => (
          <div key={item.label} className={`flex items-center ${isMobile ? 'gap-1.5' : 'gap-1'}`}>
            <div
              className={isMobile ? 'w-3 h-3 rounded-full' : 'w-2 h-2 rounded-full'}
              style={{ background: item.color, boxShadow: `0 0 4px ${item.color}` }}
            />
            <span className={`font-mono ${isMobile ? 'text-[10px]' : 'text-[9px]'}`} style={{ color: item.color }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
