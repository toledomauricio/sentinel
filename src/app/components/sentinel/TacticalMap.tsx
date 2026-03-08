import { useEffect, useRef, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMapState } from '@/hooks/useMapState';
import type { MapCityState } from '@/types/sentinel';

const ISRAEL_CENTER: L.LatLngExpression = [31.5, 34.8];
const DEFAULT_ZOOM = 7.5;
const ISRAEL_BOUNDS = L.latLngBounds([28, 33], [34.5, 37]);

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
  liveAlerts?: any[];
}

export function TacticalMap({ isSimulating, liveAlerts = [] }: TacticalMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<(L.CircleMarker | L.Marker)[]>([]);
  const liveMarkersRef = useRef<L.Marker[]>([]);
  const simMarkersRef = useRef<L.Marker[]>([]);
  const prevAlertIdsRef = useRef<Set<string>>(new Set());
  const { mapState, loading, error } = useMapState();

  const activeAlertCount = useMemo(() => {
    const fromMap = mapState.filter((cs) => cs.hasActiveAlert).length;
    const fromLive = liveAlerts.filter((a: any) => a.active).length;
    return Math.max(fromMap, fromLive);
  }, [mapState, liveAlerts]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: ISRAEL_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 6,
      maxZoom: 14,
      maxBounds: ISRAEL_BOUNDS,
      maxBoundsViscosity: 1.0,
      zoomControl: false,
      attributionControl: false,
    });

    // CARTO Dark Matter (no labels) — dark tactical base
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    // Zoom control in top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    mapRef.current = map;

    // Handle resize when container changes
    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(mapContainerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    mapState.forEach((cs) => {
      const severity = getHighestSeverity(cs);
      const isActive = cs.hasActiveAlert;
      const color = isActive && severity ? SEVERITY_COLORS[severity] : '#7dd3c8';

      if (isActive && severity) {
        // Pulsing HTML marker for active alerts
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

        const marker = L.marker([cs.city.lat, cs.city.lng], { icon }).addTo(map);
        marker.bindPopup(buildPopupContent(cs), {
          className: 'sentinel-popup',
          maxWidth: 280,
          offset: L.point(0, -5),
        });
        markersRef.current.push(marker);
      } else {
        // Static circle for inactive cities
        const marker = L.circleMarker([cs.city.lat, cs.city.lng], {
          radius: 3.5,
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
        markersRef.current.push(marker);
      }
    });
  }, [mapState]);

  // Fly-to logic — driven by liveAlerts
  useEffect(() => {
    const map = mapRef.current;
    if (!map || isSimulating) return;

    const activeAlerts = liveAlerts.filter((a: any) => a.active && a.lat && (a.lon || a.lng));
    const currentIds = new Set(activeAlerts.map((a: any) => a._id));

    // All alerts cleared — return to default view
    if (activeAlerts.length === 0 && prevAlertIdsRef.current.size > 0) {
      map.flyTo(ISRAEL_CENTER, DEFAULT_ZOOM, { duration: 1.2 });
      prevAlertIdsRef.current = currentIds;
      return;
    }

    const newAlerts = activeAlerts.filter((a: any) => !prevAlertIdsRef.current.has(a._id));

    if (newAlerts.length > 0) {
      if (activeAlerts.length === 1) {
        const a = activeAlerts[0];
        const lat = a.lat;
        const lng = a.lon ?? a.lng;
        if (isValidIsraelCoord(lat, lng)) {
          map.flyTo([lat, lng], 9, { duration: 1.2 });
          setTimeout(() => {
            let closest: L.Marker | null = null;
            let dist = Infinity;
            [...markersRef.current, ...liveMarkersRef.current].forEach((m) => {
              if (m instanceof L.Marker) {
                const p = m.getLatLng();
                const d = Math.abs(p.lat - lat) + Math.abs(p.lng - lng);
                if (d < dist) { dist = d; closest = m; }
              }
            });
            if (closest && dist < 0.1) (closest as L.Marker).openPopup();
          }, 1400);
        } else {
          map.flyTo(ISRAEL_CENTER, DEFAULT_ZOOM, { duration: 1.2 });
        }
      } else {
        // Multiple alerts — always show full Israel view
        map.flyTo(ISRAEL_CENTER, DEFAULT_ZOOM, { duration: 1.2 });
      }
    }

    prevAlertIdsRef.current = currentIds;
  }, [liveAlerts, isSimulating]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    liveMarkersRef.current.forEach((m) => m.remove());
    liveMarkersRef.current = [];

    if (isSimulating) return;

    const activeCityCoords = new Set(
      mapState.filter((cs) => cs.hasActiveAlert).map((cs) => `${cs.city.lat.toFixed(3)},${cs.city.lng.toFixed(3)}`)
    );

    const activeAlerts = liveAlerts.filter((a: any) => a.active && a.lat && (a.lon || a.lng));

    activeAlerts.forEach((alert: any) => {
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

      map.flyTo([32.05, 34.78], 9, { duration: 1 });
    } else {
      map.flyTo(ISRAEL_CENTER, DEFAULT_ZOOM, { duration: 1 });
    }
  }, [isSimulating]);

  return (
    <div
      className="flex flex-col h-full rounded-lg overflow-hidden"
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
      <div className="flex-1 relative" style={{ minHeight: '400px' }}>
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
        className="flex items-center gap-4 px-3 py-1.5 shrink-0 flex-wrap"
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
          <div key={item.label} className="flex items-center gap-1">
            <div
              className="w-2 h-2 rounded-full"
              style={{ background: item.color, boxShadow: `0 0 4px ${item.color}` }}
            />
            <span className="font-mono text-[9px]" style={{ color: item.color }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
