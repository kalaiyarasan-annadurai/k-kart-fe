import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapPoint { lat: number; lng: number; }

export default function LocationMap({ point, onSelect }: { point: MapPoint; onSelect: (point: MapPoint) => void }) {
  const element = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelect);
  const initialPoint = useRef(point);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!element.current || map.current) return;
    const instance = L.map(element.current, { zoomControl: true, scrollWheelZoom: false }).setView([initialPoint.current.lat, initialPoint.current.lng], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>',
    }).addTo(instance);
    const pin = L.marker([initialPoint.current.lat, initialPoint.current.lng], {
      draggable: true,
      icon: L.divIcon({ className: "kkart-map-pin", html: "<span></span>", iconSize: [26, 34], iconAnchor: [13, 30] }),
    }).addTo(instance);
    instance.on("click", event => onSelectRef.current({ lat: event.latlng.lat, lng: event.latlng.lng }));
    pin.on("dragend", () => { const p = pin.getLatLng(); onSelectRef.current({ lat: p.lat, lng: p.lng }); });
    map.current = instance;
    marker.current = pin;
    const resize = () => instance.invalidateSize();
    window.addEventListener("resize", resize);
    return () => { window.removeEventListener("resize", resize); instance.remove(); map.current = null; marker.current = null; };
  }, []);

  useEffect(() => {
    if (!map.current || !marker.current) return;
    marker.current.setLatLng([point.lat, point.lng]);
    map.current.setView([point.lat, point.lng], 15);
  }, [point.lat, point.lng]);

  return <>
    <div ref={element} style={{ height: 300, width: "100%", borderRadius: 10, zIndex: 0 }} />
    <style>{`.kkart-map-pin{background:none;border:0}.kkart-map-pin span{display:block;width:18px;height:18px;border:3px solid white;border-radius:50%;background:#2874f0;box-shadow:0 2px 8px #17233777}`}</style>
  </>;
}
