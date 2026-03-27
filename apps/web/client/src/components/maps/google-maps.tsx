import React, { useState, useCallback, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon issue with Leaflet + bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// World map center coordinates
const DEFAULT_CENTER: [number, number] = [20.0, 0.0];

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

// Helper to recenter map when center/zoom changes
function MapUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center[0], center[1], zoom]);
  return null;
}

const getStatusColor = (status: string) => {
  let normalizedStatus = status;
  if (status === 'not visited') normalizedStatus = 'non visité';

  switch (normalizedStatus) {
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
  let normalizedStatus = status;
  if (status === 'not visited') normalizedStatus = 'non visité';

  switch (normalizedStatus) {
    case 'visité et accepté':
      return 'Visité et accepté';
    case 'visité et refusé':
      return 'Visité et refusé';
    case 'absent':
      return 'Absent';
    case 'active':
    case 'online':
      return 'En ligne';
    case 'collected':
      return 'Collecté';
    case 'refused':
      return 'Refusé';
    case 'offline':
      return 'Hors ligne';
    case 'non visité':
    default:
      return 'Non visité';
  }
};

const createMarkerIcon = (status: string) => {
  const color = getStatusColor(status);
  const svg = `
    <svg width="28" height="38" viewBox="0 0 28 38" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 24 14 24s14-13.5 14-24C28 6.268 21.732 0 14 0z" fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="14" cy="14" r="6" fill="white"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'custom-marker-icon',
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -38],
  });
};

const GoogleMapsComponent: React.FC<GoogleMapsProps> = ({
  markers = [],
  center = { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] },
  zoom = 2,
  className = '',
  onClick,
  onMarkerClick: externalMarkerClick,
  polygons = [],
}) => {
  const [selectedMarker, setSelectedMarker] = useState<LocationMarker | null>(null);

  const handleMarkerClick = useCallback((marker: LocationMarker) => {
    setSelectedMarker(marker);
    if (externalMarkerClick) {
      externalMarkerClick(marker);
    }
  }, [externalMarkerClick]);

  const mapCenter: [number, number] = [center.lat, center.lng];

  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <style>{`
        .custom-marker-icon { background: transparent !important; border: none !important; }
        .leaflet-container { width: 100%; height: 100%; border-radius: 0.5rem; z-index: 1; }
      `}</style>
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ width: '100%', height: '100%', borderRadius: '0.5rem' }}
        scrollWheelZoom={true}
        zoomControl={true}
      >
        <MapUpdater center={mapCenter} zoom={zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Render polygons if provided */}
        {polygons.map((poly, idx) => (
          <Polygon
            key={idx}
            positions={poly.paths.map(p => [p.lat, p.lng] as [number, number])}
            pathOptions={{
              fillColor: poly.options?.fillColor || '#3b82f6',
              color: poly.options?.strokeColor || '#2563eb',
              fillOpacity: poly.options?.fillOpacity ?? 0.3,
              opacity: poly.options?.strokeOpacity ?? 0.8,
              weight: poly.options?.strokeWeight ?? 2,
            }}
            eventHandlers={poly.onClick ? { click: poly.onClick } : {}}
          />
        ))}

        {markers.map(marker => {
          const lat = Number(marker.latitude);
          const lng = Number(marker.longitude);
          if (isNaN(lat) || isNaN(lng)) return null;

          return (
            <Marker
              key={marker.id}
              position={[lat, lng]}
              icon={createMarkerIcon(marker.status)}
              eventHandlers={{
                click: () => handleMarkerClick(marker),
              }}
            >
              <Popup maxWidth={300}>
                <div className="p-2 max-w-sm">
                  {marker.content ? (
                    marker.content
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getStatusColor(marker.status) }}></div>
                        <span className="text-sm font-medium capitalize">{getStatusLabel(marker.status)}</span>
                      </div>

                      <div className="space-y-1.5">
                        {(marker.address || marker.title || marker.collectorName) && (
                          <div>
                            <h4 className="font-semibold text-sm">
                              {marker.type === 'collector' ? '👤 ' : '📍 '}
                              {marker.title || marker.collectorName || marker.address}
                            </h4>
                            {marker.address && marker.title && (
                              <p className="text-xs text-gray-600">{marker.address}</p>
                            )}
                          </div>
                        )}

                        {marker.ville && <p className="text-xs text-gray-600">{marker.ville}</p>}
                        {marker.code_postal && <p className="text-xs text-gray-600">{marker.code_postal}</p>}

                        {marker.collector_name && (
                          <div>
                            <span className="text-xs font-medium">👤 Collecteur: </span>
                            <span className="text-xs">{marker.collector_name}</span>
                          </div>
                        )}

                        {marker.phone && (
                          <div>
                            <span className="text-xs font-medium">📞 </span>
                            <span className="text-xs">{marker.phone}</span>
                          </div>
                        )}

                        {marker.updated_at && (
                          <div className="text-xs text-gray-500">
                            🕒 {new Date(marker.updated_at).toLocaleString('fr-FR')}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default GoogleMapsComponent;
