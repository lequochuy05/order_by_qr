import { Component, Suspense, lazy, useState } from 'react';
import { ExternalLink, MapPinOff, RefreshCw } from 'lucide-react';

import {
  buildGoogleMapsExternalUrl,
  isValidLatitude,
  isValidLongitude,
  parseCoordinate,
} from '@features/settings-management/lib/vietnamLocations.js';

const MapLibreLocationMap = lazy(() => import('./MapLibreLocationMap.jsx'));

class MapErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

const MapSkeleton = ({ label }) => (
  <div className="space-y-2">
    <div
      role="status"
      aria-label={label}
      className="flex h-[260px] w-full animate-pulse items-center justify-center rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] sm:h-[300px]"
    >
      <div className="h-3 w-32 rounded-full bg-[var(--qros-skeleton-bg)]" />
    </div>
  </div>
);

const MapErrorState = ({ latitude, longitude, copy, onRetry }) => {
  const hasValidPin = isValidLatitude(latitude) && isValidLongitude(longitude);
  const googleMapsUrl = buildGoogleMapsExternalUrl(
    hasValidPin ? parseCoordinate(latitude) : null,
    hasValidPin ? parseCoordinate(longitude) : null,
  );

  return (
    <div className="space-y-2">
      <div
        role="alert"
        aria-label={copy?.mapLabel}
        className="relative flex h-[260px] w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] px-6 text-center sm:h-[300px]"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--qros-orange)]/30 bg-[var(--qros-warning-bg)] text-[var(--qros-orange)]">
          <MapPinOff size={20} />
        </div>
        <p className="max-w-md text-sm font-semibold text-[var(--qros-ink)]">
          {copy?.mapLoadError}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--qros-forest)]/30 bg-[var(--qros-white)] px-4 text-sm font-bold text-[var(--qros-forest-ink)] shadow-sm transition hover:bg-[var(--qros-forest)] hover:text-white active:scale-95"
        >
          <RefreshCw size={15} />
          {copy?.mapRetry}
        </button>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={copy?.mapOpenGoogleMapsTitle}
          aria-label={copy?.mapOpenGoogleMapsTitle}
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)]/95 px-3 py-1.5 text-[11px] font-bold text-[var(--qros-ink)] shadow-sm transition hover:bg-[var(--qros-cream)]"
        >
          <ExternalLink size={12} />
          {copy?.mapOpenGoogleMaps}
        </a>

        <div className="pointer-events-none absolute bottom-2 right-2 rounded-md bg-[var(--qros-white)]/85 px-2 py-0.5 text-[10px] font-semibold text-[var(--qros-muted)]">
          © OpenStreetMap contributors · OpenFreeMap
        </div>
      </div>

      <p className="text-xs font-medium text-[var(--qros-muted)]">{copy?.mapHint}</p>
    </div>
  );
};

const LocationMapPicker = (props) => {
  const [mapError, setMapError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const handleRetry = () => {
    setMapError(false);
    setRetryCount((count) => count + 1);
  };

  if (mapError) {
    return (
      <MapErrorState
        latitude={props.latitude}
        longitude={props.longitude}
        copy={props.copy}
        onRetry={handleRetry}
      />
    );
  }

  return (
    <MapErrorBoundary key={retryCount} onError={() => setMapError(true)}>
      <Suspense fallback={<MapSkeleton label={props.copy?.mapLabel} />}>
        <MapLibreLocationMap
          key={retryCount}
          {...props}
          onFallback={() => setMapError(true)}
        />
      </Suspense>
    </MapErrorBoundary>
  );
};

export default LocationMapPicker;
