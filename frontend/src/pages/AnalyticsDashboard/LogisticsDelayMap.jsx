import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const LogisticsDelayMap = ({ data }) => {
    const mapRef = useRef(null);
    const leafletMap = useRef(null);
    const markersLayer = useRef(null);

    useEffect(() => {
        if (!mapRef.current) return;

        // Initialize map if not exists
        if (!leafletMap.current) {
            leafletMap.current = L.map(mapRef.current, {
                zoomControl: true,
                scrollWheelZoom: true,
                attributionControl: false
            }).setView([13.0827, 80.2707], 12); // Chennai center

            L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(leafletMap.current);
            markersLayer.current = L.layerGroup().addTo(leafletMap.current);
        }

        // Clear existing markers
        markersLayer.current.clearLayers();

        if (data && data.length > 0) {
            const group = L.featureGroup();
            
            data.forEach(shipment => {
                const lat = parseFloat(shipment.latitude);
                const lng = parseFloat(shipment.longitude);
                
                if (!isNaN(lat) && !isNaN(lng)) {
                    // Risk-based color coding
                    const risk = shipment.risk_level?.toUpperCase();
                    const color = risk === 'HIGH' ? '#EF4444' : risk === 'MEDIUM' ? '#3B82F6' : '#10B981';
                    
                    const marker = L.circleMarker([lat, lng], {
                        radius: 8,
                        color: color,
                        fillColor: color,
                        fillOpacity: 0.6,
                        weight: 2
                    }).bindPopup(`
                        <div style="color: #000; font-family: sans-serif; min-width: 150px;">
                            <strong style="display: block; font-size: 14px; margin-bottom: 5px; border-bottom: 1px solid #eee; padding-bottom: 5px;">
                                Order: ${shipment.order_id}
                            </strong>
                            <div style="margin-bottom: 3px;"><strong>Address:</strong> ${shipment.address || 'N/A'}</div>
                            <div style="margin-bottom: 3px;"><strong>Delay:</strong> <span style="color: ${color}; font-weight: bold;">${shipment.delay_minutes} mins</span></div>
                            <div><strong>Risk Status:</strong> <span style="background: ${color}20; color: ${color}; padding: 1px 4px; border-radius: 3px; font-weight: bold;">${risk}</span></div>
                        </div>
                    `);
                    
                    marker.addTo(markersLayer.current).addTo(group);
                }
            });

            // Adjust view to fit markers
            if (group.getLayers().length > 0) {
                leafletMap.current.fitBounds(group.getBounds(), { padding: [50, 50], maxZoom: 14 });
            }
        }
    }, [data]);

    return (
        <div 
            ref={mapRef} 
            className="logistics-map-container" 
            style={{ 
                height: '100%', 
                width: '100%', 
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.05)'
            }} 
        />
    );
};

export default LogisticsDelayMap;
