import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Compass, Crosshair, MapPin, Search } from 'lucide-react';
import { Warehouse } from '../../types';
import { calculateDistanceKm } from '../../domain/warehouses';

interface WarehouseMapPickerProps {
  latitude: number;
  longitude: number;
  radiusKm: number;
  warehouseName?: string;
  address?: string;
  otherWarehouses?: Warehouse[];
  interactive?: boolean;
  onChangeLocation?: (coords: {
    latitude: number;
    longitude: number;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  }) => void;
  heightClass?: string;
}

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => any;
        Marker: new (opts: Record<string, unknown>) => any;
        Circle: new (opts: Record<string, unknown>) => any;
        Geocoder: new () => {
          geocode: (
            req: Record<string, unknown>,
            cb: (results: any[] | null, status: string) => void
          ) => void;
        };
        places?: {
          Autocomplete: new (input: HTMLInputElement, opts?: Record<string, unknown>) => any;
        };
      };
    };
  }
}

let mapsScriptPromise: Promise<boolean> | null = null;

function loadGoogleMapsScript(apiKey: string): Promise<boolean> {
  if (typeof window === 'undefined' || !apiKey) return Promise.resolve(false);
  if (window.google?.maps) return Promise.resolve(true);
  if (mapsScriptPromise) return mapsScriptPromise;

  mapsScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.maps));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return mapsScriptPromise;
}

export const WarehouseMapPicker: React.FC<WarehouseMapPickerProps> = ({
  latitude,
  longitude,
  radiusKm,
  warehouseName = 'Selected Warehouse',
  address = '',
  otherWarehouses = [],
  interactive = true,
  onChangeLocation,
  heightClass = 'h-72',
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const circleRef = useRef<any>(null);
  const otherCirclesRef = useRef<any[]>([]);

  const [mapsReady, setMapsReady] = useState(false);
  const [mapsFailed, setMapsFailed] = useState(!apiKey);
  const [searchQuery, setSearchQuery] = useState('');
  const [geocodeError, setGeocodeError] = useState<string | null>(null);

  const safeLat = Number.isFinite(latitude) ? latitude : 0;
  const safeLng = Number.isFinite(longitude) ? longitude : 0;
  const safeRadius = Number.isFinite(radiusKm) && radiusKm > 0 ? radiusKm : 1;

  // Load Google Maps SDK only if VITE_GOOGLE_MAPS_API_KEY is configured
  useEffect(() => {
    if (!apiKey) {
      setMapsFailed(true);
      return;
    }
    let cancelled = false;
    loadGoogleMapsScript(apiKey).then((ok) => {
      if (cancelled) return;
      if (ok) {
        setMapsReady(true);
        setMapsFailed(false);
      } else {
        setMapsFailed(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  // Initialize Google Map when ready
  useEffect(() => {
    if (!mapsReady || !mapContainerRef.current || !window.google?.maps) return;

    const gmaps = window.google.maps;
    const center = { lat: safeLat, lng: safeLng };
    const map = new gmaps.Map(mapContainerRef.current, {
      center,
      zoom: safeRadius > 25 ? 10 : safeRadius > 10 ? 11 : 12,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
    });
    mapRef.current = map;

    const marker = new gmaps.Marker({
      position: center,
      map,
      draggable: interactive,
      title: warehouseName,
    });
    markerRef.current = marker;

    const circle = new gmaps.Circle({
      strokeColor: '#174D35',
      strokeOpacity: 0.9,
      strokeWeight: 2,
      fillColor: '#2E8B57',
      fillOpacity: 0.18,
      map,
      center,
      radius: safeRadius * 1000,
    });
    circleRef.current = circle;

    const emitPosition = (lat: number, lng: number) => {
      if (!onChangeLocation) return;
      const geocoder = new gmaps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const components = results[0].address_components || [];
          const findComp = (type: string) =>
            components.find((c: any) => c.types?.includes(type))?.long_name || '';
          onChangeLocation({
            latitude: Number(lat.toFixed(6)),
            longitude: Number(lng.toFixed(6)),
            address: results[0].formatted_address,
            city: findComp('locality') || findComp('administrative_area_level_2'),
            state: findComp('administrative_area_level_1'),
            postalCode: findComp('postal_code'),
            country: findComp('country'),
          });
        } else {
          onChangeLocation({
            latitude: Number(lat.toFixed(6)),
            longitude: Number(lng.toFixed(6)),
          });
        }
      });
    };

    if (interactive) {
      map.addListener('click', (e: any) => {
        if (!e?.latLng) return;
        emitPosition(e.latLng.lat(), e.latLng.lng());
      });

      marker.addListener('dragend', (e: any) => {
        if (!e?.latLng) return;
        emitPosition(e.latLng.lat(), e.latLng.lng());
      });

      if (gmaps.places && searchInputRef.current) {
        const ac = new gmaps.places.Autocomplete(searchInputRef.current, {
          fields: ['formatted_address', 'geometry', 'address_components'],
        });
        ac.addListener('place_changed', () => {
          const place = ac.getPlace();
          const loc = place?.geometry?.location;
          if (!loc || !onChangeLocation) return;
          const lat = Number(loc.lat().toFixed(6));
          const lng = Number(loc.lng().toFixed(6));
          const components = place.address_components || [];
          const findComp = (type: string) =>
            components.find((c: any) => c.types?.includes(type))?.long_name || '';
          onChangeLocation({
            latitude: lat,
            longitude: lng,
            address: place.formatted_address,
            city: findComp('locality') || findComp('administrative_area_level_2'),
            state: findComp('administrative_area_level_1'),
            postalCode: findComp('postal_code'),
            country: findComp('country'),
          });
        });
      }
    }

    return () => {
      otherCirclesRef.current.forEach((c) => c.setMap(null));
      otherCirclesRef.current = [];
      circle.setMap(null);
      marker.setMap(null);
    };
  }, [mapsReady, interactive]);

  // Update Google Map marker, center, and radius circle dynamically
  useEffect(() => {
    if (!mapsReady || !mapRef.current || !markerRef.current || !circleRef.current) return;
    const pos = { lat: safeLat, lng: safeLng };
    markerRef.current.setPosition(pos);
    markerRef.current.setTitle(warehouseName);
    circleRef.current.setCenter(pos);
    circleRef.current.setRadius(safeRadius * 1000);
    mapRef.current.panTo(pos);

    if (window.google?.maps) {
      otherCirclesRef.current.forEach((c) => c.setMap(null));
      otherCirclesRef.current = otherWarehouses
        .filter((w) => w.status === 'Active')
        .map(
          (w) =>
            new window.google!.maps.Circle({
              strokeColor: '#E7A83E',
              strokeOpacity: 0.75,
              strokeWeight: 1.5,
              fillColor: '#E7A83E',
              fillOpacity: 0.08,
              map: mapRef.current,
              center: { lat: w.latitude, lng: w.longitude },
              radius: w.deliveryRadiusKm * 1000,
            })
        );
    }
  }, [mapsReady, safeLat, safeLng, safeRadius, warehouseName, otherWarehouses]);

  const handleGeocodeSearch = () => {
    setGeocodeError(null);
    if (!searchQuery.trim()) return;
    if (mapsReady && window.google?.maps) {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address: searchQuery }, (results, status) => {
        if (status === 'OK' && results && results[0] && onChangeLocation) {
          const loc = results[0].geometry.location;
          onChangeLocation({
            latitude: Number(loc.lat().toFixed(6)),
            longitude: Number(loc.lng().toFixed(6)),
            address: results[0].formatted_address,
          });
        } else {
          setGeocodeError('Address not found via Google Geocoding. Enter coordinates manually.');
        }
      });
    } else {
      setGeocodeError(
        'Google Maps API key is not configured. Click the coordinate preview or enter lat/lng manually.'
      );
    }
  };

  // Accurate geographic projection for SVG fallback preview
  const svgSize = { w: 600, h: 320 };
  const spanKm = Math.max(safeRadius * 3.1, 18);
  const kmPerPx = spanKm / (svgSize.h * 0.85);
  const degLatPerKm = 1 / 110.574;
  const cosLat = Math.max(0.2, Math.cos((safeLat * Math.PI) / 180));
  const degLngPerKm = 1 / (111.32 * cosLat);

  const projectPoint = (lat: number, lng: number) => {
    const dxKm = (lng - safeLng) / degLngPerKm;
    const dyKm = (lat - safeLat) / degLatPerKm;
    return {
      x: svgSize.w / 2 + dxKm / kmPerPx,
      y: svgSize.h / 2 - dyKm / kmPerPx,
    };
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!interactive || !onChangeLocation) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * svgSize.w;
    const clickY = ((e.clientY - rect.top) / rect.height) * svgSize.h;
    const dxKm = (clickX - svgSize.w / 2) * kmPerPx;
    const dyKm = (svgSize.h / 2 - clickY) * kmPerPx;
    const nextLat = Math.max(-90, Math.min(90, safeLat + dyKm * degLatPerKm));
    const nextLng = Math.max(-180, Math.min(180, safeLng + dxKm * degLngPerKm));
    onChangeLocation({
      latitude: Number(nextLat.toFixed(6)),
      longitude: Number(nextLng.toFixed(6)),
    });
  };

  const nearbyOverlaps = useMemo(
    () =>
      otherWarehouses
        .filter((w) => w.status === 'Active')
        .map((w) => ({
          warehouse: w,
          distKm: calculateDistanceKm(safeLat, safeLng, w.latitude, w.longitude),
        }))
        .filter(({ warehouse, distKm }) => distKm < safeRadius + warehouse.deliveryRadiusKm),
    [otherWarehouses, safeLat, safeLng, safeRadius]
  );

  return (
    <div className="space-y-2.5">
      {interactive && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#718078]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleGeocodeSearch();
                }
              }}
              placeholder="Search city, area, landmark, or address..."
              className="h-9 w-full rounded-xl border border-[#E6EBE5] bg-white pr-3 pl-9 text-xs text-[#17251D] focus:border-[#174D35] focus:outline-none dark:border-[#2A302D] dark:bg-[#191D1B] dark:text-[#ECEFED]"
            />
          </div>
          <button
            type="button"
            onClick={handleGeocodeSearch}
            className="rounded-xl border border-[#E6EBE5] bg-white px-3 text-xs font-semibold text-[#174D35] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:bg-[#191D1B] dark:text-[#B7E66B]"
          >
            Locate
          </button>
        </div>
      )}

      {geocodeError && (
        <p className="flex items-center gap-1.5 text-[11px] text-[#E7A83E]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {geocodeError}
        </p>
      )}

      {mapsReady && !mapsFailed ? (
        <div
          ref={mapContainerRef}
          className={`w-full overflow-hidden rounded-2xl border border-[#E6EBE5] dark:border-[#2A302D] ${heightClass}`}
        />
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
            <span className="flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              {apiKey
                ? 'Google Maps unavailable — interactive geographic radius preview active.'
                : 'Add VITE_GOOGLE_MAPS_API_KEY to enable live Google Maps tiles. Geographic coordinate & radius preview active.'}
            </span>
            {interactive && (
              <span className="hidden shrink-0 font-semibold sm:inline">Click map to move pin</span>
            )}
          </div>

          <div
            className={`relative w-full overflow-hidden rounded-2xl border border-[#E6EBE5] bg-[#EFF4EC] dark:border-[#2A302D] dark:bg-[#141A17] ${heightClass}`}
          >
            <svg
              viewBox={`0 0 ${svgSize.w} ${svgSize.h}`}
              onClick={handleSvgClick}
              className={`h-full w-full ${interactive ? 'cursor-crosshair' : ''}`}
              role="img"
              aria-label={`Service radius map for ${warehouseName} (${safeRadius} km)`}
            >
              {/* Coordinate Grid */}
              <defs>
                <pattern id="geo-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.6"
                    className="text-[#174D35]/15 dark:text-white/10"
                  />
                </pattern>
              </defs>
              <rect width={svgSize.w} height={svgSize.h} fill="url(#geo-grid)" />

              {/* Other Active Warehouses & Overlapping Service Circles */}
              {otherWarehouses
                .filter((w) => w.status === 'Active')
                .map((w) => {
                  const pt = projectPoint(w.latitude, w.longitude);
                  const rPx = w.deliveryRadiusKm / kmPerPx;
                  if (pt.x + rPx < -50 || pt.x - rPx > svgSize.w + 50) return null;
                  return (
                    <g key={w.id}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={rPx}
                        fill="rgba(231, 168, 62, 0.10)"
                        stroke="#E7A83E"
                        strokeWidth="1.5"
                        strokeDasharray="5 4"
                      />
                      <circle cx={pt.x} cy={pt.y} r="4.5" fill="#E7A83E" />
                      <text
                        x={pt.x}
                        y={pt.y - 10}
                        textAnchor="middle"
                        className="fill-[#8A5A10] text-[10px] font-semibold dark:fill-amber-300"
                      >
                        {w.warehouseCode} ({w.deliveryRadiusKm} km)
                      </text>
                    </g>
                  );
                })}

              {/* Primary Warehouse Geographic Service Circle */}
              <circle
                cx={svgSize.w / 2}
                cy={svgSize.h / 2}
                r={safeRadius / kmPerPx}
                fill="rgba(46, 139, 87, 0.16)"
                stroke="#174D35"
                strokeWidth="2"
                className="transition-all duration-300 dark:stroke-[#B7E66B]"
              />

              {/* Radius Measurement Line */}
              <line
                x1={svgSize.w / 2}
                y1={svgSize.h / 2}
                x2={svgSize.w / 2 + safeRadius / kmPerPx}
                y2={svgSize.h / 2}
                stroke="#174D35"
                strokeWidth="1.5"
                strokeDasharray="4 3"
                className="dark:stroke-[#B7E66B]"
              />
              <text
                x={svgSize.w / 2 + (safeRadius / kmPerPx) * 0.5}
                y={svgSize.h / 2 - 6}
                textAnchor="middle"
                className="fill-[#174D35] text-[10px] font-bold dark:fill-[#B7E66B]"
              >
                {safeRadius} km
              </text>

              {/* Warehouse Center Marker */}
              <circle
                cx={svgSize.w / 2}
                cy={svgSize.h / 2}
                r="8"
                fill="#174D35"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
            </svg>

            {/* Bottom Coordinate & Boundary Overlay */}
            <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6EBE5] bg-white/90 px-3 py-2 text-[11px] backdrop-blur-sm dark:border-[#2A302D] dark:bg-[#191D1B]/90">
              <div className="flex items-center gap-1.5 font-medium text-[#17251D] dark:text-[#ECEFED]">
                <MapPin className="h-3.5 w-3.5 text-[#174D35] dark:text-[#B7E66B]" />
                <span className="max-w-[220px] truncate">{address || warehouseName}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] text-[#718078] dark:text-[#98A29D]">
                <span className="inline-flex items-center gap-1">
                  <Crosshair className="h-3 w-3" />
                  {safeLat.toFixed(4)}, {safeLng.toFixed(4)}
                </span>
                <span className="font-semibold text-[#174D35] dark:text-[#B7E66B]">
                  R = {safeRadius} km
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {nearbyOverlaps.length > 0 && (
        <p className="text-[11px] text-[#718078] dark:text-[#98A29D]">
          Overlaps with:{' '}
          <span className="font-semibold text-[#17251D] dark:text-[#ECEFED]">
            {nearbyOverlaps.map((o) => `${o.warehouse.warehouseName} (${o.warehouse.deliveryRadiusKm} km)`).join(', ')}
          </span>
          . Customer orders in overlapping zones route to the nearest active warehouse.
        </p>
      )}
    </div>
  );
};
