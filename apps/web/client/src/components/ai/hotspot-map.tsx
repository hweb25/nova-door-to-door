import React from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface HotspotMapProps {
  hotspots: Array<{
    lat?: number;
    latitude?: number;
    lng?: number;
    longitude?: number;
    weight?: number;
    confidence?: number;
  }>;
  height?: string;
}

const HotspotMap: React.FC<HotspotMapProps> = ({ hotspots, height = "400px" }) => {
  const center: [number, number] = [45.5017, -73.5673]; // Montréal

  return (
    <div style={{ height, width: "100%" }}>
      <style>{`
        .leaflet-container { width: 100%; height: 100%; border-radius: 0.5rem; z-index: 1; }
      `}</style>
      <MapContainer
        center={center}
        zoom={12}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {hotspots.map((spot, index) => {
          const lat = spot.lat ?? spot.latitude ?? 0;
          const lng = spot.lng ?? spot.longitude ?? 0;
          const weight = spot.weight ?? spot.confidence ?? 0.5;
          if (!lat || !lng) return null;

          return (
            <CircleMarker
              key={index}
              center={[lat, lng]}
              radius={Math.max(8, weight * 25)}
              pathOptions={{
                fillColor: `hsl(${(1 - weight) * 60}, 100%, 50%)`,
                color: `hsl(${(1 - weight) * 60}, 100%, 40%)`,
                fillOpacity: 0.6,
                weight: 2,
              }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-medium">Zone d'activité</p>
                  <p>Intensité: {(weight * 100).toFixed(0)}%</p>
                  <p className="text-xs text-gray-500">
                    {lat.toFixed(4)}, {lng.toFixed(4)}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default HotspotMap;
