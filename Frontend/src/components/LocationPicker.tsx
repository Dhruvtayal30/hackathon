import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

// Fix default Leaflet marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

type Props = {
  onLocationChange: (lat: number, lng: number) => void;
};

export default function LocationPicker({
  onLocationChange,
}: Props) {
  const [position, setPosition] =
    useState<[number, number]>([28.6139, 77.2090]); // Delhi default

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newPos: [number, number] = [
          pos.coords.latitude,
          pos.coords.longitude,
        ];

        setPosition(newPos);
        onLocationChange(newPos[0], newPos[1]);
      },
      () => {}
    );
  }, []);
  function DraggableMarker({
  position,
  setPosition,
  onLocationChange,
}: {
  position: [number, number];
  setPosition: React.Dispatch<
    React.SetStateAction<[number, number]>
  >;
  onLocationChange: (lat: number, lng: number) => void;
}) {
  const map = useMapEvents({});

  useEffect(() => {
    map.setView(position, 16);
  }, [position, map]);

  return (
    <Marker
      draggable
      position={position}
      eventHandlers={{
        dragend(e) {
          const marker = e.target;

          const latlng = marker.getLatLng();

          const newPos: [number, number] = [
            latlng.lat,
            latlng.lng,
          ];

          setPosition(newPos);

          onLocationChange(newPos[0], newPos[1]);
        },
      }}
    />
  );
}

  return (
    <div className="space-y-3">

      <MapContainer
        center={position}
        zoom={16}
        scrollWheelZoom
        className="h-96 w-full rounded-xl border"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <DraggableMarker
          position={position}
          setPosition={setPosition}
          onLocationChange={onLocationChange}
        />

      </MapContainer>

      <div className="rounded-lg bg-muted p-3 text-sm">

        <p>
          <strong>Latitude:</strong>{" "}
          {position[0].toFixed(6)}
        </p>

        <p>
          <strong>Longitude:</strong>{" "}
          {position[1].toFixed(6)}
        </p>

        <p className="mt-2 text-muted-foreground">
          Drag the marker to the exact complaint location.
        </p>

      </div>

    </div>
  );
}