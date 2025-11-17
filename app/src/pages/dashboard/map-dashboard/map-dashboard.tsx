import { useEffect, useState, useMemo } from "react";
import GoogleMap, { MapMarker } from "./google-map";
import UserChatPanel from "./user-chat-panel";
import {
  RecommendationResponse,
  Session,
} from "@travel-collaboration-app/common/model";
import useQueryMutation from "../../../hooks/queries/useQueryMutation";

interface IMapProps {
  session: Session;
}

const MapDashboard = ({ session }: IMapProps) => {
  const [accRecommendationResponses, setAccRecommendationResponses] = useState<
    RecommendationResponse[]
  >([]);
  const { mutate: sendChatMessage, data: locationRecommendationsData } =
    useQueryMutation<RecommendationResponse>("chat/message", "post");

  useEffect(() => {
    if (locationRecommendationsData) {
      console.log({ locationRecommendationsData });
      setAccRecommendationResponses([
        ...accRecommendationResponses,
        locationRecommendationsData,
      ]);
    }
  }, [locationRecommendationsData]);

  const onMessageSend = (message: string) => {
    sendChatMessage({
      sessionId: session.id,
      message,
    });
  };

  // Convert all valid recommendation locations to map markers
  const markers: MapMarker[] = useMemo(() => {
    const allMarkers: MapMarker[] = [];

    accRecommendationResponses.forEach((response) => {
      if (response.isValidFormat && response.locations) {
        response.locations.forEach((location) => {
          allMarkers.push({
            id:
              location.placeId || `${location.latitude}-${location.longitude}`,
            lat: location.latitude,
            lng: location.longitude,
            title: location.name,
            data: location, // Store full location data for later use
          });
        });
      }
    });

    return allMarkers;
  }, [accRecommendationResponses]);

  const handleMarkerClick = (marker: MapMarker) => {
    console.log("Marker clicked:", marker);
    // TODO: You can add logic here to highlight the location card in the chat panel
    // or show a popup with location details
  };

  return (
    <div className="h-screen w-screen relative">
      <GoogleMap
        bounds={{
          minLat: Number(session.bbox_min_latitude),
          maxLat: Number(session.bbox_max_latitude),
          minLng: Number(session.bbox_min_longitude),
          maxLng: Number(session.bbox_max_longitude),
        }}
        markers={markers}
        onMarkerClick={handleMarkerClick}
      />
      <div className="absolute z-1 grid top-4 left-4 right-4 bottom-4 p-4 pointer-events-none grid-cols-12 gap-4">
        <div className="col-start-0 col-span-2 h-full max-h-[calc(100vh-4rem)] pointer-events-auto">
          <UserChatPanel
            onMessageSend={onMessageSend}
            recommendationResponse={accRecommendationResponses}
          />
        </div>
      </div>
    </div>
  );
};

export default MapDashboard;
