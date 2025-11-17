import React, { useCallback, useRef, useState } from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  icon?: string;
  title?: string;
  data?: any;
}

export interface MapBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export type { MapMarker as MapMarkerType };

interface GoogleMapComponentProps {
  markers: MapMarker[];
  bounds: MapBounds;
  onMarkerClick?: (marker: MapMarker) => void;
  mapContainerClassName?: string;
  zoom?: number;
  restrictPanning?: boolean; // Restrict panning to bounds
  minZoom?: number; // Minimum zoom level
  maxZoom?: number; // Maximum zoom level
}

const defaultMapContainerStyle = {
  width: "100%",
  height: "100%",
};

const GoogleMapComponent: React.FC<GoogleMapComponentProps> = ({
  markers,
  bounds,
  onMarkerClick,
  mapContainerClassName,
  zoom = 12,
  restrictPanning = true,
  minZoom = 10,
  maxZoom = 18,
}) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const [, setMapLoaded] = useState(false);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  const onMapLoad = useCallback(
    (map: google.maps.Map) => {
      mapRef.current = map;

      // Fit map-dashboard to provided bounds
      const googleBounds = new google.maps.LatLngBounds(
        new google.maps.LatLng(bounds.minLat, bounds.minLng),
        new google.maps.LatLng(bounds.maxLat, bounds.maxLng),
      );

      map.fitBounds(googleBounds);
      setMapLoaded(true);
    },
    [bounds],
  );

  const handleMarkerClick = (marker: MapMarker) => {
    if (onMarkerClick) {
      onMarkerClick(marker);
    }
  };

  if (loadError) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-100">
        <div className="text-center">
          <p className="text-red-600 font-semibold mb-2">
            Error loading Google Maps
          </p>
          <p className="text-gray-600 text-sm">{loadError.message}</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-100">
        <div className="text-center">
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  const mapOptions = {
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: true,
    zoomControl: true,
    restriction: restrictPanning
      ? {
          latLngBounds: {
            north: bounds.maxLat,
            south: bounds.minLat,
            east: bounds.maxLng,
            west: bounds.minLng,
          },
          strictBounds: false,
        }
      : undefined,
    minZoom: minZoom,
    maxZoom: maxZoom,
  };

  return (
    <div className={mapContainerClassName || "w-full h-full"}>
      {/* @ts-expect-error - React 18 type compatibility issue with @react-google-maps/api */}
      <GoogleMap
        mapContainerStyle={defaultMapContainerStyle}
        onLoad={onMapLoad}
        options={mapOptions}
        zoom={zoom}
      >
        {markers.map((marker) => (
          // @ts-expect-error - React 18 type compatibility issue with @react-google-maps/api
          <Marker
            icon={
              marker.icon
                ? {
                    url: marker.icon,
                    scaledSize: new google.maps.Size(40, 40),
                  }
                : undefined
            }
            key={marker.id}
            label={{
              text: marker.title || "",
              color: "#1F2937",
              fontSize: "13px",
              fontWeight: "bold",
            }}
            onClick={() => handleMarkerClick(marker)}
            position={{ lat: marker.lat, lng: marker.lng }}
            title={marker.title}
          />
        ))}
      </GoogleMap>
    </div>
  );
};

export default GoogleMapComponent;
