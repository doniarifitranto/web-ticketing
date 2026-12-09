import { useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { PIN_CATEGORY_META } from '../constants/icons';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPinDivIcon(pin, isSelected) {
  const meta = PIN_CATEGORY_META[pin.category] || PIN_CATEGORY_META.lainnya;
  const Icon = meta.icon;
  const iconSvg = renderToStaticMarkup(<Icon size={16} strokeWidth={2.3} />);
  const selectedClass = isSelected ? 'map-pin-wrap--selected' : '';

  return L.divIcon({
    className: `map-pin-divicon ${selectedClass}`,
    iconSize: [48, 64],
    iconAnchor: [24, 24],
    html: `
      <div class="map-pin-wrap ${selectedClass}" title="${escapeHtml(pin.name)} (${escapeHtml(meta.label)})">
        <span class="pin-marker">
          <span class="pin-marker__shape pin-marker__shape--${meta.shape}" style="background-color: ${meta.color}; color: ${meta.iconColor};">
            ${iconSvg}
          </span>
        </span>
        <span class="map-pin-label">${escapeHtml(pin.name)}</span>
      </div>
    `,
  });
}

function buildFallbackCanvasDataUrl(width, height) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="100%" height="100%" fill="#E2F1E7" />
      <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="#8FA3AD" stroke-width="4" stroke-dasharray="16 12" rx="16" />
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#17222B" font-family="sans-serif" font-size="32" font-weight="700">
        Denah venue belum diunggah
      </text>
      <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="#46555F" font-family="sans-serif" font-size="22">
        Pin lokasi tetap dapat diakses dari peta dan daftar tempat
      </text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function VenueMap({
  imageUrl,
  width = 1200,
  height = 800,
  pins = [],
  selectedPinId = '',
  editable = false,
  onSelectPin,
  onAddPin,
  onMovePin,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const overlayRef = useRef(null);
  const markersLayerRef = useRef(null);

  const safeWidth = width > 0 ? width : 1200;
  const safeHeight = height > 0 ? height : 800;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      crs: L.CRS.Simple,
      minZoom: -2,
      maxZoom: 2,
      zoomSnap: 0.25,
      zoomControl: false,
      attributionControl: false,
    });

    const markersLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const bounds = [
      [0, 0],
      [safeHeight, safeWidth],
    ];

    if (overlayRef.current) {
      map.removeLayer(overlayRef.current);
      overlayRef.current = null;
    }

    const url = imageUrl || buildFallbackCanvasDataUrl(safeWidth, safeHeight);
    overlayRef.current = L.imageOverlay(url, bounds).addTo(map);
    map.setMaxBounds([
      [-safeHeight * 0.15, -safeWidth * 0.15],
      [safeHeight * 1.15, safeWidth * 1.15],
    ]);
    map.fitBounds(bounds);
  }, [imageUrl, safeWidth, safeHeight]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;

    function handleMapClick(e) {
      if (!editable || !onAddPin) return;
      const x = clamp(e.latlng.lng / safeWidth, 0, 1);
      const y = clamp(1 - e.latlng.lat / safeHeight, 0, 1);
      onAddPin(Number(x.toFixed(4)), Number(y.toFixed(4)));
    }

    map.on('click', handleMapClick);
    return () => {
      map.off('click', handleMapClick);
    };
  }, [editable, onAddPin, safeWidth, safeHeight]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    for (const pin of pins) {
      const lat = (1 - Number(pin.y)) * safeHeight;
      const lng = Number(pin.x) * safeWidth;
      const isSelected = pin.id === selectedPinId;

      const marker = L.marker([lat, lng], {
        icon: buildPinDivIcon(pin, isSelected),
        draggable: editable,
        keyboard: true,
        title: pin.name,
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (onSelectPin) onSelectPin(pin);
      });

      if (editable && onMovePin) {
        marker.on('dragend', (e) => {
          const pos = e.target.getLatLng();
          const nextX = clamp(pos.lng / safeWidth, 0, 1);
          const nextY = clamp(1 - pos.lat / safeHeight, 0, 1);
          onMovePin(pin.id, Number(nextX.toFixed(4)), Number(nextY.toFixed(4)));
        });
      }

      marker.addTo(layer);
    }
  }, [pins, selectedPinId, editable, safeWidth, safeHeight, onSelectPin, onMovePin]);

  // Geser peta ke pin yang dipilih (mis. saat memilih dari daftar teks)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPinId) return;
    const target = pins.find((p) => p.id === selectedPinId);
    if (!target) return;
    const lat = (1 - Number(target.y)) * safeHeight;
    const lng = Number(target.x) * safeWidth;
    map.panTo([lat, lng], { animate: true });
  }, [selectedPinId, pins, safeWidth, safeHeight]);

  function handleZoomIn() {
    mapRef.current?.zoomIn(0.5);
  }

  function handleZoomOut() {
    mapRef.current?.zoomOut(0.5);
  }

  function handleResetView() {
    mapRef.current?.fitBounds([
      [0, 0],
      [safeHeight, safeWidth],
    ]);
  }

  return (
    <div className="venue-map-wrapper">
      <div
        ref={containerRef}
        className={`venue-map-canvas ${editable ? 'venue-map-canvas--editable' : ''}`}
        role="region"
        aria-label="Peta interaktif denah venue"
      />
      <div className="venue-map-controls" role="group" aria-label="Kontrol zoom peta">
        <button
          type="button"
          className="btn btn--secondary map-ctrl-btn"
          aria-label="Perbesar peta"
          onClick={handleZoomIn}
        >
          <Plus size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="btn btn--secondary map-ctrl-btn"
          aria-label="Perkecil peta"
          onClick={handleZoomOut}
        >
          <Minus size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="btn btn--secondary map-ctrl-btn"
          aria-label="Reset tampilan peta"
          onClick={handleResetView}
        >
          <Maximize2 size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
