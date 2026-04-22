"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import * as turf from "@turf/turf";

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!;

async function fetchPlaces(lat: number, lng: number) {
    const res = await fetch(`/api/places?lat=${lat}&lng=${lng}`);
    return await res.json();
}

type Props = {
    selectedTime: number;
    transportMode: String;
};

export default function MapView({ selectedTime, transportMode }: Props) {
    const mapContainer = useRef<HTMLDivElement>(null);
    const mapRef = useRef<mapboxgl.Map | null>(null);
    const markersRef = useRef<mapboxgl.Marker[]>([]);
    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
        null
    );

    // Initialize map
    useEffect(() => {
        if (!mapContainer.current) return;

        navigator.geolocation.getCurrentPosition((position) => {
            const { latitude, longitude } = position.coords;

            setCoords({ lat: latitude, lng: longitude });

            const map = new mapboxgl.Map({
                container: mapContainer.current!,
                style: "mapbox://styles/mapbox/streets-v12",
                center: [longitude, latitude],
                zoom: 12,
            });

            new mapboxgl.Marker()
                .setLngLat([longitude, latitude])
                .addTo(map);

            mapRef.current = map;
        });
    }, []);

    // Update isochrone + places
    useEffect(() => {
        if (!coords || !mapRef.current) return;

        const fetchIsochrone = async () => {
            const { lat, lng } = coords;
            const map = mapRef.current;
            if (!map) return;
            map.addControl(new mapboxgl.NavigationControl(), "top-right");

            let profile = "mapbox/driving";
            let effectiveTime = selectedTime;

            if (transportMode === "walk") {
                profile = "mapbox/walking";
            }

            if (transportMode === "bike") {
                profile = "mapbox/driving";
                effectiveTime = Math.round(selectedTime * 1.3);
            }

            const response = await fetch(
                `https://api.mapbox.com/isochrone/v1/${profile}/${lng},${lat}?contours_minutes=${effectiveTime}&polygons=true&access_token=${mapboxgl.accessToken}`
            );

            const data = await response.json();

            const polygon = data.features[0];

            // Remove old isochrone
            if (map.getSource("isochrone")) {
                (map.getSource("isochrone") as mapboxgl.GeoJSONSource).setData(data);
            } else {
                map.addSource("isochrone", {
                    type: "geojson",
                    data: data,
                });



                map.addLayer({
                    id: "isochrone-layer",
                    type: "fill",
                    source: "isochrone",
                    paint: {
                        "fill-color": "#3b82f6",
                        "fill-opacity": 0.3,
                    },
                });
            }

            // Remove old markers
            markersRef.current.forEach((marker) => marker.remove());
            markersRef.current = [];

            const searchPoints = [
                { lat, lng },
                { lat: lat + 0.02, lng },
                { lat: lat - 0.02, lng },
                { lat, lng: lng + 0.02 },
                { lat, lng: lng - 0.02 },
            ];

            let allPlaces: any[] = [];

            for (const point of searchPoints) {
                const result = await fetchPlaces(point.lat, point.lng);
                allPlaces = [...allPlaces, ...result.results];
            }

            const uniquePlaces = Array.from(
                new Map(allPlaces.map((p) => [p.place_id, p])).values()
            );
            // Filter places inside polygon
            allPlaces.forEach((place: any) => {

                const rating = place.rating ?? 0;
                const reviews = place.user_ratings_total ?? 0;

                if (rating < 2 || reviews < 5) return;

                const point = turf.point([
                    place.geometry.location.lng,
                    place.geometry.location.lat,
                ]);

                const inside = turf.booleanPointInPolygon(point, polygon);

                if (!inside) return;

                const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
    <div style="font-family: sans-serif;">
      <strong>${place.name}</strong><br/>
      ⭐ ${rating} (${reviews} reviews)<br/><br/>
      <a 
        href="https://www.google.com/maps/dir/?api=1&destination=${place.geometry.location.lat},${place.geometry.location.lng}"
        target="_blank"
        style="color: blue;"
      >
        Navigate
      </a>
    </div>
  `);

                const el = document.createElement("div");

                let icon = "📍"; // default

                if (place.types?.includes("restaurant")) icon = "🍔";
                else if (place.types?.includes("cafe")) icon = "☕";
                else if (place.types?.includes("bar")) icon = "🍺";
                else if (place.types?.includes("movie_theater")) icon = "🎬";
                else if (place.types?.includes("park")) icon = "🌳";
                else if (place.types?.includes("shopping_mall")) icon = "🛍️";

                el.textContent = icon;
                // ⭐ UX trick: scale icon by rating
                if (rating >= 4.7) el.style.fontSize = "30px";
                else if (rating >= 4.5) el.style.fontSize = "26px";
                else el.style.fontSize = "22px";
                el.style.cursor = "pointer";

                const marker = new mapboxgl.Marker(el)
                    .setLngLat([
                        place.geometry.location.lng,
                        place.geometry.location.lat,
                    ])
                    .setPopup(popup)
                    .addTo(map);

                markersRef.current.push(marker);

            });
        };

        fetchIsochrone();
    }, [selectedTime,transportMode, coords]);

    return <div ref={mapContainer} className="w-full h-screen" />;
}