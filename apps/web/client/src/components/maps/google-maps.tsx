import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, Polygon } from '@react-google-maps/api';

const DEFAULT_CENTER = { lat: 45.5017, lng: -73.5673 }; // Montreal

export type LocationMarker = {
  id: number;
  latitude: number;
  longitude: number;
  title?: string;
  status: 'active' | 'collected' | 'refused' | 'absent' | 'pending' | 'non visité' | 'visité et accepté' | 'visité et refusé' | 'tracking' | 'online' | 'offline';
  collectorName?: string;
  content?: React.ReactNode;
  address?: string;
  ville?: string;
  code_postal?: string;
  collector_id?: number;
  collector_name?: string;
  location_lat?: string;
  location_lng?: string;
  updated_at?: string;
  fullAddress?: string;
  phone?: string;
  email?: string;
  notes?: string;
  name?: string;
  tracking_status?: string;
  type?: string;
};

interface GoogleMapsProps {
  markers?: LocationMarker[];
  center?: { lat: number; lng: number };
  zoom?: number;
  className?: string;
  onClick?: (e: any) => void;
  onMarkerClick?: (marker: LocationMarker) => void;
  showQuebecBoundary?: boolean;
  polygons?: Array<{
    paths: Array<{ lat: number; lng: number }>;
    options?: {
      fillColor?: string;
      strokeColor?: string;
      fillOpacity?: number;
      strokeOpacity?: number;
      strokeWeight?: number;
    };
    onClick?: () => void;
  }>;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'visité et accepté':
    case 'collected':
    case 'active':
    case 'online':
      return '#22c55e';
    case 'visité et refusé':
    case 'refused':
      return '#ef4444';
    case 'absent':
    case 'offline':
      return '#f59e0b';
    case 'non visité':
    case 'pending':
    default:
      return '#3b82f6';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'visité et accepté': return 'Visité et accepté';
    case 'visité et refusé': return 'Visité et refusé';
    case 'absent': return 'Absent';
    case 'active':
    case 'online': return 'En ligne';
    case 'collected': return 'Collecté';
    case 'refused': return 'Refusé';
    case 'offline': return 'Hors ligne';
    case 'non visité':
    default: return 'Non visité';
  }
};

// Dark mode map styles
const darkMapStyles = [
  { elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a2e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8892b0' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#2a2a4a' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#1e1e3a' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#6b7280' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1a2e1a' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2a2a4a' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1a1a2e' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3a3a5a' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#2a2a4a' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1a2e' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#4a6fa5' }] },
];

const lightMapStyles: google.maps.MapTypeStyle[] = [];

const createMarkerSvg = (color: string) => {
  const svg = `<svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.3)"/>
      </filter>
    </defs>
    <path d="M16 0C7.163 0 0 7.163 0 16c0 12 16 26 16 26s16-14 16-26C32 7.163 24.837 0 16 0z" fill="${color}" stroke="white" stroke-width="2" filter="url(#shadow)"/>
    <circle cx="16" cy="16" r="6" fill="white"/>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const GoogleMapsComponent: React.FC<GoogleMapsProps> = ({
  markers = [],
  center = DEFAULT_CENTER,
  zoom = 12,
  className = '',
  onClick,
  onMarkerClick: externalMarkerClick,
  polygons = [],
}) => {
  const [selectedMarker, setSelectedMarker] = useState<LocationMarker | null>(null);
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

  // Watch for theme changes
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '';

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    id: 'nova-google-maps',
  });

  const mapOptions = useMemo(() => ({
    styles: isDark ? darkMapStyles : lightMapStyles,
    disableDefaultUI: false,
    zoomControl: true,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: true,
    gestureHandling: 'greedy' as const,
  }), [isDark]);

  const handleMarkerClick = useCallback((marker: LocationMarker) => {
    setSelectedMarker(marker);
    if (externalMarkerClick) externalMarkerClick(marker);
  }, [externalMarkerClick]);

  // Fallback if no API key - use a styled placeholder with Leaflet
  if (!apiKey || loadError) {
    return (
      <div className={`${className} relative overflow-hidden rounded-xl`} style={{ width: '100%', height: '100%' }}>
        <FallbackMap
          markers={markers}
          center={center}
          zoom={zoom}
          onMarkerClick={handleMarkerClick}
          selectedMarker={selectedMarker}
          setSelectedMarker={setSelectedMarker}
          polygons={polygons}
        />
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className={`${className} flex items-center justify-center bg-card rounded-xl border border-border`} style={{ width: '100%', height: '100%' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground">Chargement de la carte...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%', borderRadius: '0.75rem' }}
        center={center}
        zoom={zoom}
        options={mapOptions}
        onClick={onClick}
      >
        {polygons.map((poly, idx) => (
          <Polygon
            key={idx}
            paths={poly.paths}
            options={{
              fillColor: poly.options?.fillColor || '#3b82f6',
              strokeColor: poly.options?.strokeColor || '#2563eb',
              fillOpacity: poly.options?.fillOpacity ?? 0.3,
              strokeOpacity: poly.options?.strokeOpacity ?? 0.8,
              strokeWeight: poly.options?.strokeWeight ?? 2,
            }}
            onClick={poly.onClick}
          />
        ))}

        {markers.map(marker => {
          const lat = Number(marker.latitude);
          const lng = Number(marker.longitude);
          if (isNaN(lat) || isNaN(lng)) return null;

          return (
            <Marker
              key={marker.id}
              position={{ lat, lng }}
              icon={{
                url: createMarkerSvg(getStatusColor(marker.status)),
                scaledSize: new google.maps.Size(32, 42),
                anchor: new google.maps.Point(16, 42),
              }}
              onClick={() => handleMarkerClick(marker)}
            />
          );
        })}

        {selectedMarker && (
          <InfoWindow
            position={{ lat: Number(selectedMarker.latitude), lng: Number(selectedMarker.longitude) }}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="p-2 max-w-xs text-gray-900">
              {selectedMarker.content ? (
                selectedMarker.content
              ) : (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getStatusColor(selectedMarker.status) }} />
                    <span className="text-sm font-semibold">{getStatusLabel(selectedMarker.status)}</span>
                  </div>
                  {(selectedMarker.address || selectedMarker.title || selectedMarker.collectorName) && (
                    <h4 className="font-semibold text-sm mb-1">
                      {selectedMarker.type === 'collector' ? '👤 ' : '📍 '}
                      {selectedMarker.title || selectedMarker.collectorName || selectedMarker.address}
                    </h4>
                  )}
                  {selectedMarker.ville && <p className="text-xs text-gray-600">{selectedMarker.ville}</p>}
                  {selectedMarker.collector_name && (
                    <p className="text-xs"><strong>Agent:</strong> {selectedMarker.collector_name}</p>
                  )}
                  {selectedMarker.phone && <p className="text-xs">📞 {selectedMarker.phone}</p>}
                  {selectedMarker.updated_at && (
                    <p className="text-xs text-gray-500 mt-1">
                      🕒 {new Date(selectedMarker.updated_at).toLocaleString('fr-FR')}
                    </p>
                  )}
                </div>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
};

// Fallback map using Leaflet when no Google Maps API key
const FallbackMap: React.FC<{
  markers: LocationMarker[];
  center: { lat: number; lng: number };
  zoom: number;
  onMarkerClick: (m: LocationMarker) => void;
  selectedMarker: LocationMarker | null;
  setSelectedMarker: (m: LocationMarker | null) => void;
  polygons: GoogleMapsProps['polygons'];
}> = ({ markers, center, zoom, onMarkerClick, selectedMarker, setSelectedMarker, polygons }) => {
  // Dynamic import for Leaflet fallback
  const [LeafletComponents, setLeafletComponents] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      import('react-leaflet'),
      import('leaflet'),
      import('leaflet/dist/leaflet.css'),
    ]).then(([rl, L]) => {
      delete (L.default.Icon.Default.prototype as any)._getIconUrl;
      L.default.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });
      setLeafletComponents({ ...rl, L: L.default });
    });
  }, []);

  if (!LeafletComponents) {
    return (
      <div className="flex items-center justify-center h-full bg-card rounded-xl">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker: LMarker, Popup, Polygon: LPolygon, useMap } = LeafletComponents;
  const L = LeafletComponents.L;

  const createIcon = (status: string) => {
    const color = getStatusColor(status);
    const svg = `<svg width="28" height="38" viewBox="0 0 28 38" xmlns="http://www.w3.org/2000/svg"><path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 24 14 24s14-13.5 14-24C28 6.268 21.732 0 14 0z" fill="${color}" stroke="white" stroke-width="2"/><circle cx="14" cy="14" r="6" fill="white"/></svg>`;
    return L.divIcon({ html: svg, className: 'custom-marker-icon', iconSize: [28, 38], iconAnchor: [14, 38], popupAnchor: [0, -38] });
  };

  // Use CartoDB dark tiles for better look
  const isDark = document.documentElement.classList.contains('dark');
  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  return (
    <>
      <style>{`.custom-marker-icon { background: transparent !important; border: none !important; } .leaflet-container { width: 100%; height: 100%; border-radius: 0.75rem; z-index: 1; }`}</style>
      <MapContainer center={[center.lat, center.lng]} zoom={zoom} style={{ width: '100%', height: '100%', borderRadius: '0.75rem' }} scrollWheelZoom={true}>
        <TileLayer attribution='&copy; <a href="https://carto.com">CARTO</a>' url={tileUrl} />
        {(polygons || []).map((poly: any, idx: number) => (
          <LPolygon key={idx} positions={poly.paths.map((p: any) => [p.lat, p.lng])} pathOptions={{ fillColor: poly.options?.fillColor || '#3b82f6', color: poly.options?.strokeColor || '#2563eb', fillOpacity: poly.options?.fillOpacity ?? 0.3, opacity: poly.options?.strokeOpacity ?? 0.8, weight: poly.options?.strokeWeight ?? 2 }} />
        ))}
        {markers.map(marker => {
          const lat = Number(marker.latitude);
          const lng = Number(marker.longitude);
          if (isNaN(lat) || isNaN(lng)) return null;
          return (
            <LMarker key={marker.id} position={[lat, lng]} icon={createIcon(marker.status)} eventHandlers={{ click: () => onMarkerClick(marker) }}>
              <Popup maxWidth={300}>
                <div className="p-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getStatusColor(marker.status) }} />
                    <span className="text-sm font-medium">{getStatusLabel(marker.status)}</span>
                  </div>
                  {marker.title && <h4 className="font-semibold text-sm">{marker.title}</h4>}
                  {marker.address && <p className="text-xs text-gray-600">{marker.address}</p>}
                  {marker.collector_name && <p className="text-xs"><strong>Agent:</strong> {marker.collector_name}</p>}
                </div>
              </Popup>
            </LMarker>
          );
        })}
      </MapContainer>
    </>
  );
};

export default GoogleMapsComponent;
