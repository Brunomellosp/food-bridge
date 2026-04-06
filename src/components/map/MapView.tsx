import { useState, useEffect, useRef } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { haversine, formatDistance, estimateDriveTime } from '@/utils/haversine';
import { StatusBadge, UrgencyBadge } from '@/components/shared/StatusBadge';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Tooltip, useMap } from 'react-leaflet';
import { X, Eye, EyeOff } from 'lucide-react';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function createDivIcon(emoji: string, color: string, size = 40): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: ${color};
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: ${size * 0.45}px;
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    ">${emoji}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createPulsingIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<div style="
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #22c55e;
      border: 3px solid white;
      box-shadow: 0 0 0 0 rgba(34,197,94,0.6);
      animation: pulse-urgent 2s infinite;
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export function MapView() {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const users = useFoodBridgeStore((s) => s.users);
  const donations = useFoodBridgeStore((s) => s.donations);

  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);
  const [hoveredDonorId, setHoveredDonorId] = useState<string | null>(null);
  const [selectedDonorId, setSelectedDonorId] = useState<string | null>(null);

  if (!currentUser) return null;

  const isNgo = currentUser.role === 'NGO';
  const isDonor = currentUser.role === 'DONOR';

  const filteredDonors = users.filter((u) => {
    if (u.role !== 'DONOR') return false;
    if (showOnlyAvailable) {
      return donations.some((d) => d.donorId === u.id && d.status === 'AVAILABLE');
    }
    return true;
  });

  const filteredNgos = users.filter((u) => u.role === 'NGO' && u.id !== currentUser.id);

  const ngoDonations = (donorId: string) =>
    donations.filter((d) => d.donorId === donorId && d.status === 'AVAILABLE');

  const hoveredDonor = hoveredDonorId ? users.find((u) => u.id === hoveredDonorId) : null;
  const lineCoords = hoveredDonor && isNgo
    ? [[currentUser.lat, currentUser.lng], [hoveredDonor.lat, hoveredDonor.lng]] as [number, number][]
    : null;
  const lineDist = hoveredDonor && isNgo
    ? haversine(currentUser.lat, currentUser.lng, hoveredDonor.lat, hoveredDonor.lng)
    : 0;

  return (
    <div className="relative h-[calc(100vh-8rem)] rounded-xl overflow-hidden border border-slate-200 shadow-sm">
      <MapContainer
        center={[-23.5505, -46.6333]}
        zoom={12}
        className="w-full h-full"
        zoomControl={false}
      >
        <MapController center={[-23.5505, -46.6333]} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {lineCoords && (
          <Polyline
            positions={lineCoords}
            pathOptions={{ color: '#6366f1', dashArray: '8, 8', weight: 3 }}
          >
            <Tooltip
              position={[(currentUser.lat + (hoveredDonor?.lat || 0)) / 2, (currentUser.lng + (hoveredDonor?.lng || 0)) / 2]}
              sticky
              direction="top"
            >
              <span className="text-xs font-mono">{formatDistance(lineDist)} · {estimateDriveTime(lineDist)}</span>
            </Tooltip>
          </Polyline>
        )}

        {filteredDonors.map((donor) => {
          const availDonations = ngoDonations(donor.id);
          const hasAvailable = availDonations.length > 0;
          return (
            <Marker
              key={donor.id}
              position={[donor.lat, donor.lng]}
              icon={createDivIcon('🏪', '#f97316')}
              eventHandlers={{
                mouseover: () => setHoveredDonorId(donor.id),
                mouseout: () => setHoveredDonorId(null),
                click: () => setSelectedDonorId(selectedDonorId === donor.id ? null : donor.id),
              }}
            >
              <Popup>
                <div className="min-w-[200px]">
                  <p className="font-display font-bold text-sm mb-1">🏪 {donor.name}</p>
                  <p className="text-xs text-slate-500 mb-2">Doador · {donor.category}</p>
                  <div className="border-t border-slate-200 pt-2">
                    {hasAvailable ? (
                      <>
                        <p className="text-xs font-semibold text-slate-700 mb-1">{availDonations.length} doações disponíveis:</p>
                        {availDonations.map((d) => (
                          <div key={d.id} className="flex items-center justify-between py-1">
                            <span className="text-xs">
                              {d.imageEmoji} {d.title} — {d.weightKg}kg
                            </span>
                            <UrgencyBadge level={d.urgencyLevel} />
                          </div>
                        ))}
                      </>
                    ) : (
                      <p className="text-xs text-slate-400">Nenhuma doação disponível</p>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {filteredNgos.map((ngo) => (
          <Marker
            key={ngo.id}
            position={[ngo.lat, ngo.lng]}
            icon={createDivIcon('🤝', '#6366f1')}
          >
            <Popup>
              <div className="min-w-[200px]">
                <p className="font-display font-bold text-sm mb-1">🤝 {ngo.name}</p>
                <p className="text-xs text-slate-500">{ngo.category}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {filteredDonors
          .filter((d) => ngoDonations(d.id).length > 0)
          .map((donor) => (
            <Marker
              key={`pulse-${donor.id}`}
              position={[donor.lat, donor.lng]}
              icon={createPulsingIcon()}
              interactive={false}
            />
          ))}
      </MapContainer>

      {/* Legend panel */}
      <div className="absolute top-4 right-4 bg-white rounded-xl border border-slate-200 shadow-lg p-4 z-[1000] max-w-[220px]">
        <h4 className="text-xs font-semibold text-slate-700 uppercase mb-2">Legenda</h4>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-orange-500 flex items-center justify-center text-white text-[8px]">🏪</span>
            <span className="text-slate-600">Doador</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center text-white text-[8px]">🤝</span>
            <span className="text-slate-600">ONG</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500 border border-white" />
            <span className="text-slate-600">Doação disponível</span>
          </div>
        </div>
        <button
          onClick={() => setShowOnlyAvailable(!showOnlyAvailable)}
          className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 transition-colors"
        >
          {showOnlyAvailable ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showOnlyAvailable ? 'Mostrar todos' : 'Apenas disponíveis'}
        </button>
      </div>
    </div>
  );
}
