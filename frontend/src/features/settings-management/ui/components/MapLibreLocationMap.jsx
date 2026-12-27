import { useEffect, useRef, useState } from 'react';
import { Crosshair, ExternalLink, Minus, Plus } from 'lucide-react';
import { MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';

import {
  DEFAULT_PIN_ZOOM,
  DEFAULT_VIETNAM_CENTER,
  MAP_STYLE_URL,
  MAX_MAP_ZOOM,
  MIN_MAP_ZOOM,
  buildGoogleMapsExternalUrl,
  isValidLatitude,
  isValidLongitude,
  parseCoordinate,
} from '@features/settings-management/lib/vietnamLocations.js';

setWorkerUrl(maplibreWorkerUrl);

const STYLE_LOAD_TIMEOUT_MS = 10_000;

const supportsWebGL = () => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
};

const createPinElement = (label) => {
  const el = document.createElement('div');
  el.setAttribute('aria-label', label || 'Restaurant pin');
  el.style.width = '34px';
  el.style.height = '34px';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.pointerEvents = 'none';
  el.style.filter = 'drop-shadow(0 3px 6px rgba(0, 0, 0, 0.25))';

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '34');
  svg.setAttribute('height', '34');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'var(--qros-orange)');
  svg.setAttribute('stroke', 'var(--qros-white)');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0',
  );
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('cx', '12');
  circle.setAttribute('cy', '10');
  circle.setAttribute('r', '3');
  circle.setAttribute('fill', 'var(--qros-white)');
  circle.setAttribute('stroke', 'none');

  svg.appendChild(path);
  svg.appendChild(circle);
  el.appendChild(svg);
  return el;
};

const MapLibreLocationMap = ({
  latitude,
  longitude,
  onSelectCoordinates,
  onFallback,
  copy,
}) => {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const styleLoadedRef = useRef(false);
  const fallbackTriggeredRef = useRef(false);
  const onSelectRef = useRef(onSelectCoordinates);
  const onFallbackRef = useRef(onFallback);

  const hasValidPin = isValidLatitude(latitude) && isValidLongitude(longitude);
  const pinLat = hasValidPin ? parseCoordinate(latitude) : null;
  const pinLon = hasValidPin ? parseCoordinate(longitude) : null;
  const pinKey = hasValidPin ? `${pinLat.toFixed(5)},${pinLon.toFixed(5)}` : 'none';
  const initialPinRef = useRef({ hasValidPin, pinLat, pinLon });
  const pinLabelRef = useRef(copy.mapPinLabel);

  const [zoom, setZoom] = useState(hasValidPin ? DEFAULT_PIN_ZOOM : DEFAULT_VIETNAM_CENTER.zoom);

  useEffect(() => {
    onSelectRef.current = onSelectCoordinates;
    onFallbackRef.current = onFallback;
    pinLabelRef.current = copy.mapPinLabel;
  });

  // Initialize MapLibre once on mount.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const triggerFallback = () => {
      if (fallbackTriggeredRef.current) return;
      fallbackTriggeredRef.current = true;
      onFallbackRef.current?.();
    };

    if (!supportsWebGL()) {
      triggerFallback();
      return undefined;
    }

    const init = initialPinRef.current;
    const initialCenter = init.hasValidPin
      ? [init.pinLon, init.pinLat]
      : [DEFAULT_VIETNAM_CENTER.lon, DEFAULT_VIETNAM_CENTER.lat];
    const initialZoom = init.hasValidPin ? DEFAULT_PIN_ZOOM : DEFAULT_VIETNAM_CENTER.zoom;

    let map;
    try {
      map = new MapLibreMap({
        container,
        style: MAP_STYLE_URL,
        center: initialCenter,
        zoom: initialZoom,
        minZoom: MIN_MAP_ZOOM,
        maxZoom: MAX_MAP_ZOOM,
        attributionControl: false,
      });
    } catch {
      triggerFallback();
      return undefined;
    }

    mapRef.current = map;
    styleLoadedRef.current = false;

    const loadTimer = window.setTimeout(() => {
      if (!styleLoadedRef.current) {
        triggerFallback();
      }
    }, STYLE_LOAD_TIMEOUT_MS);

    map.on('load', () => {
      styleLoadedRef.current = true;
      window.clearTimeout(loadTimer);
    });

    map.on('error', () => {
      if (!styleLoadedRef.current) {
        window.clearTimeout(loadTimer);
        triggerFallback();
      }
    });

    map.on('zoomend', () => {
      setZoom(map.getZoom());
    });

    map.on('click', (event) => {
      const { lng, lat } = event.lngLat;
      onSelectRef.current?.({
        lat: Number(lat.toFixed(6)),
        lon: Number(lng.toFixed(6)),
      });
    });

    if (init.hasValidPin) {
      markerRef.current = new Marker({
        element: createPinElement(pinLabelRef.current),
        anchor: 'bottom',
      })
        .setLngLat([init.pinLon, init.pinLat])
        .addTo(map);
    }

    return () => {
      window.clearTimeout(loadTimer);
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync pin marker and ease camera when coordinates change externally.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (hasValidPin) {
      if (!markerRef.current) {
        markerRef.current = new Marker({
          element: createPinElement(pinLabelRef.current),
          anchor: 'bottom',
        })
          .setLngLat([pinLon, pinLat])
          .addTo(map);
      } else {
        markerRef.current.setLngLat([pinLon, pinLat]);
      }

      map.easeTo({
        center: [pinLon, pinLat],
        zoom: Math.max(map.getZoom(), DEFAULT_PIN_ZOOM),
        duration: 350,
      });
    } else {
      markerRef.current?.remove();
      markerRef.current = null;
      map.easeTo({
        center: [DEFAULT_VIETNAM_CENTER.lon, DEFAULT_VIETNAM_CENTER.lat],
        zoom: DEFAULT_VIETNAM_CENTER.zoom,
        duration: 350,
      });
    }
  }, [hasValidPin, pinKey, pinLat, pinLon]);

  const handleZoom = (delta) => {
    const map = mapRef.current;
    if (!map) return;
    const nextZoom = Math.max(MIN_MAP_ZOOM, Math.min(MAX_MAP_ZOOM, map.getZoom() + delta));
    map.easeTo({ zoom: nextZoom, duration: 200 });
  };

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    if (hasValidPin) {
      map.easeTo({
        center: [pinLon, pinLat],
        zoom: Math.max(map.getZoom(), DEFAULT_PIN_ZOOM),
        duration: 350,
      });
    } else {
      map.easeTo({
        center: [DEFAULT_VIETNAM_CENTER.lon, DEFAULT_VIETNAM_CENTER.lat],
        zoom: DEFAULT_VIETNAM_CENTER.zoom,
        duration: 350,
      });
    }
  };

  const googleMapsUrl = buildGoogleMapsExternalUrl(pinLat, pinLon);

  return (
    <div className="space-y-2">
      <div
        role="application"
        aria-label={copy.mapLabel}
        className="relative h-[260px] w-full overflow-hidden rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] sm:h-[300px]"
      >
        <div ref={containerRef} className="h-full w-full cursor-crosshair" />

        {/* Controls */}
        <div className="absolute left-3 top-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => handleZoom(1)}
            disabled={zoom >= MAX_MAP_ZOOM}
            aria-label={copy.mapZoomIn}
            title={copy.mapZoomIn}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)]/95 text-[var(--qros-ink)] shadow-sm transition hover:bg-[var(--qros-cream)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-1)}
            disabled={zoom <= MIN_MAP_ZOOM}
            aria-label={copy.mapZoomOut}
            title={copy.mapZoomOut}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)]/95 text-[var(--qros-ink)] shadow-sm transition hover:bg-[var(--qros-cream)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Minus size={16} />
          </button>
          <button
            type="button"
            onClick={handleRecenter}
            aria-label={copy.mapRecenter}
            title={copy.mapRecenter}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)]/95 text-[var(--qros-ink)] shadow-sm transition hover:bg-[var(--qros-cream)]"
          >
            <Crosshair size={16} />
          </button>
        </div>

        {/* External Google Maps link */}
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={copy.mapOpenGoogleMapsTitle}
          aria-label={copy.mapOpenGoogleMapsTitle}
          className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)]/95 px-3 py-1.5 text-[11px] font-bold text-[var(--qros-ink)] shadow-sm transition hover:bg-[var(--qros-cream)]"
        >
          <ExternalLink size={12} />
          {copy.mapOpenGoogleMaps}
        </a>

        {/* Attribution */}
        <div className="pointer-events-none absolute bottom-2 right-2 z-20 rounded-md bg-[var(--qros-white)]/85 px-2 py-0.5 text-[10px] font-semibold text-[var(--qros-muted)]">
          © OpenStreetMap contributors · OpenFreeMap
        </div>
      </div>

      <p className="text-xs font-medium text-[var(--qros-muted)]">{copy.mapHint}</p>
    </div>
  );
};

export default MapLibreLocationMap;
