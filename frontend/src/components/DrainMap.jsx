import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Circle,
  Popup,
  useMap,
  useMapEvents,
} from 'react-leaflet';

const LEVEL_COLORS = {
  Critical: '#f43f5e',
  High: '#f59e0b',
  Medium: '#3b82f6',
  Low: '#22d3ee',
};

function MapFlyController({ focusPoint }) {
  const map = useMap();

  useEffect(() => {
    if (!focusPoint || focusPoint.length !== 2) return;
    const [lat, lng] = focusPoint;
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.flyTo([lat, lng], 14, { duration: 0.7 });
    }
  }, [focusPoint, map]);

  return null;
}

function MapClickPicker({ enabled, onPickLocation }) {
  useMapEvents({
    click(e) {
      if (enabled && onPickLocation) {
        onPickLocation(Number(e.latlng.lat.toFixed(4)), Number(e.latlng.lng.toFixed(4)));
      }
    },
  });
  return null;
}

export default function DrainMap({
  reports = [],
  zones = [],
  showReports = true,
  showZones = true,
  focusPoint = null,
  center = [19.076, 72.8777],
  zoom = 13,
  heightClass = 'h-[420px]',
  pickMode = false,
  pickedPosition = null,
  onPickLocation = null,
}) {
  return (
    <div className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-navy-800`}>
      <MapContainer center={center} zoom={zoom} maxZoom={16} className="h-full w-full" scrollWheelZoom>
        <TileLayer
          attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
          url="https://services.arcgisonline.com/arcgis/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          maxZoom={16}
        />
        <TileLayer
          url="https://services.arcgisonline.com/arcgis/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
          maxZoom={16}
        />

        <MapFlyController focusPoint={focusPoint} />
        <MapClickPicker enabled={pickMode} onPickLocation={onPickLocation} />

        {/* Flood Risk Zone Circles */}
        {showZones &&
          zones.map((zone) => {
            const lat = Number(zone.latitude ?? zone.lat);
            const lng = Number(zone.longitude ?? zone.lng);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
            const color = LEVEL_COLORS[zone.level] || '#22d3ee';

            return (
              <Circle
                key={zone._id || zone.id}
                center={[lat, lng]}
                radius={420}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.16,
                  weight: 1.5,
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <div className="font-semibold text-white">{zone.name}</div>
                    <div>
                      Flood Risk: <span className="font-bold">{zone.riskScore}%</span> ({zone.level})
                    </div>
                    <div className="text-slate-300">{zone.drainsFlagged} flagged drains</div>
                  </div>
                </Popup>
              </Circle>
            );
          })}

        {/* Citizen Drain Report Markers */}
        {showReports &&
          reports.map((report) => {
            const lat = Number(report.latitude ?? report.lat);
            const lng = Number(report.longitude ?? report.lng);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
            const color = LEVEL_COLORS[report.severity] || '#22d3ee';

            return (
              <CircleMarker
                key={report._id || report.id}
                center={[lat, lng]}
                radius={8}
                pathOptions={{
                  color: '#050814',
                  weight: 2,
                  fillColor: color,
                  fillOpacity: 0.95,
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1 max-w-[210px]">
                    <div className="font-semibold text-white">{report.title}</div>
                    <div className="text-slate-300">{report.location}</div>
                    <div className="flex items-center gap-2 pt-0.5">
                      <span style={{ color }} className="font-semibold">
                        {report.severity}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-200">{report.status}</span>
                    </div>
                    {report.description && (
                      <p className="text-slate-400 pt-0.5">{report.description}</p>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

        {/* Picked Pin Preview for ReportPage */}
        {pickMode && pickedPosition && (
          <CircleMarker
            center={pickedPosition}
            radius={9}
            pathOptions={{
              color: '#ffffff',
              weight: 2,
              fillColor: '#22d3ee',
              fillOpacity: 1,
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
