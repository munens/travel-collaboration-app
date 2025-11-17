import { LocationRecommendation } from "@travel-collaboration-app/common/model";
import LocationCard from "./location-card";

interface ValidResponseBubbleProps {
  message: string;
  locations: LocationRecommendation[];
}

const ValidResponseBubble = ({
  message,
  locations,
}: ValidResponseBubbleProps) => (
  <div className="flex justify-start">
    <div className="text-white rounded-lg px-4 py-3 max-w-[93%] border border-white/30">
      <p className="text-sm font-semibold mb-3">{message}</p>
      <div className="space-y-4">
        {locations.map((location, index) => (
          <LocationCard key={location.placeId || index} location={location} />
        ))}
      </div>
    </div>
  </div>
);

export default ValidResponseBubble;
