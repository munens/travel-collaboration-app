import React from "react";
import GoogleMap from "./google-map";
import UserChatPanel from "./user-chat-panel";
import { Session } from "@travel-collaboration-app/common/model";

interface IMapProps {
  session: Session;
}

const MapDashboard = ({ session }: IMapProps) => (
  <div className="h-screen w-screen relative">
    <GoogleMap
      bounds={{
        minLat: session.bbox_min_latitude,
        maxLat: session.bbox_max_latitude,
        minLng: session.bbox_min_longitude,
        maxLng: session.bbox_max_longitude,
      }}
      markers={[]}
    />
    <div className="absolute z-1 grid top-4 left-4 right-4 bottom-4 p-4 pointer-events-none grid-cols-12 gap-4">
      <div className="col-start-0 col-span-2 h-full pointer-events-auto">
        <UserChatPanel />
      </div>
    </div>
  </div>
);

export default MapDashboard;
