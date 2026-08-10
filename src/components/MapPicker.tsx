import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapPickerProps {
  userLat: number;
  userLng: number;
  storeLat: number;
  storeLng: number;
  maxRadiusMeters: number;
  isValidLocation: boolean;
  distanceMeters: number;
  onLocationChange?: (lat: number, lng: number) => void;
  interactive?: boolean;
}

export const MapPicker: React.FC<MapPickerProps> = ({
  userLat,
  userLng,
  storeLat,
  storeLng,
  maxRadiusMeters,
  isValidLocation,
  distanceMeters,
  onLocationChange,
  interactive = false
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const storeMarkerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);

  // Initialize Map ONCE
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.off();
        mapInstanceRef.current.remove();
      } catch (e) {
        console.error('Error removing map:', e);
      }
      mapInstanceRef.current = null;
    }

    try {
      const initialLat = userLat || storeLat || -6.2297;
      const initialLng = userLng || storeLng || 106.8083;

      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false
      }).setView([initialLat, initialLng], 17);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;

      // Invalidate size on container render
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 200);
    } catch (e) {
      console.error('Error initializing Leaflet map:', e);
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.off();
          mapInstanceRef.current.remove();
        } catch (e) {
          console.error('Error removing map:', e);
        }
        mapInstanceRef.current = null;
        userMarkerRef.current = null;
        storeMarkerRef.current = null;
        circleRef.current = null;
      }
    };
  }, []); // Run once on mount

  // Update Markers, Circle, and Bounds dynamically
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Custom icons
    const storeIcon = L.divIcon({
      html: `<div class="bg-amber-600 text-white rounded-full w-9 h-9 flex items-center justify-center font-bold shadow-lg border-2 border-white text-xs">☕</div>`,
      className: 'custom-leaflet-icon',
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    const userIcon = L.divIcon({
      html: `<div class="${isValidLocation ? 'bg-emerald-500' : 'bg-rose-500'} text-white rounded-full w-8 h-8 flex items-center justify-center font-bold shadow-lg border-2 border-white text-xs animate-pulse">📍</div>`,
      className: 'custom-leaflet-icon',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    // Store marker
    if (!storeMarkerRef.current) {
      storeMarkerRef.current = L.marker([storeLat, storeLng], { icon: storeIcon })
        .addTo(map)
        .bindPopup('<b>Kopi Skala Outlet</b><br/>Pusat Lokasi Presensi');
    } else {
      storeMarkerRef.current.setLatLng([storeLat, storeLng]);
      storeMarkerRef.current.setIcon(storeIcon);
    }

    // Geofence circle
    if (!circleRef.current) {
      circleRef.current = L.circle([storeLat, storeLng], {
        color: isValidLocation ? '#10b981' : '#f43f5e',
        fillColor: isValidLocation ? '#10b981' : '#f43f5e',
        fillOpacity: 0.15,
        radius: maxRadiusMeters
      }).addTo(map);
    } else {
      circleRef.current.setLatLng([storeLat, storeLng]);
      circleRef.current.setRadius(maxRadiusMeters);
      circleRef.current.setStyle({
        color: isValidLocation ? '#10b981' : '#f43f5e',
        fillColor: isValidLocation ? '#10b981' : '#f43f5e'
      });
    }

    // User location marker
    if (!userMarkerRef.current) {
      const userMarker = L.marker([userLat, userLng], { icon: userIcon, draggable: interactive })
        .addTo(map)
        .bindPopup(`<b>Posisi Anda</b><br/>Jarak ke outlet: ${Math.round(distanceMeters)}m`);

      if (interactive && onLocationChange) {
        userMarker.on('dragend', () => {
          const latLng = userMarker.getLatLng();
          onLocationChange(latLng.lat, latLng.lng);
        });

        map.off('click');
        map.on('click', (e: L.LeafletMouseEvent) => {
          userMarker.setLatLng(e.latlng);
          onLocationChange(e.latlng.lat, e.latlng.lng);
        });
      }

      userMarkerRef.current = userMarker;
    } else {
      userMarkerRef.current.setLatLng([userLat, userLng]);
      userMarkerRef.current.setIcon(userIcon);
      if (userMarkerRef.current.getPopup()) {
        userMarkerRef.current.getPopup()?.setContent(`<b>Posisi Anda</b><br/>Jarak ke outlet: ${Math.round(distanceMeters)}m`);
      }
    }

    // Adjust bounds if coordinates are valid
    if (userLat && userLng && storeLat && storeLng) {
      try {
        const bounds = L.latLngBounds([
          [userLat, userLng],
          [storeLat, storeLng]
        ]);
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 18 });
      } catch (e) {
        console.error('Error fitting map bounds:', e);
      }
    }
  }, [userLat, userLng, storeLat, storeLng, maxRadiusMeters, isValidLocation, distanceMeters, interactive, onLocationChange]);

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-stone-700 shadow-inner min-h-[220px]">
      <div ref={mapContainerRef} className="w-full h-full min-h-[220px]" />
      <div className="absolute bottom-2 left-2 z-[1000] bg-stone-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-stone-700 text-xs flex items-center gap-2 shadow-lg pointer-events-none">
        <span className={`w-2.5 h-2.5 rounded-full ${isValidLocation ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'}`} />
        <span className="font-semibold text-stone-200">
          {isValidLocation ? 'Di Dalam Radius Outlet' : 'Di Luar Radius Outlet'}
        </span>
        <span className="text-stone-400">({Math.round(distanceMeters)}m dari kedai)</span>
      </div>
    </div>
  );
};

