import { LocationRecommendation } from "@travel-collaboration-app/common/model";

interface LocationCardProps {
  location: LocationRecommendation;
}

const LocationCard = ({ location }: LocationCardProps) => {
  const renderPriceLevel = (priceLevel?: number) => {
    if (!priceLevel) return "N/A";
    return "$".repeat(priceLevel);
  };

  return (
    <div className="bg-white/20 rounded-md p-3 shadow-sm border border-white/40 backdrop-blur-sm">
      {/* Location Name */}
      <h3 className="font-bold text-base mb-1 text-white">{location.name}</h3>

      {/* Rating, Reviews, and Price */}
      <div className="flex items-center gap-3 mb-2 text-xs">
        {location.rating ? (
          <span className="flex items-center">
            <span className="text-yellow-400 mr-1">★</span>
            <span className="font-semibold text-white">{location.rating}</span>
          </span>
        ) : null}
        {location.reviewCount ? (
          <span className="text-white/80">
            ({location.reviewCount.toLocaleString()} reviews)
          </span>
        ) : null}
        {location.priceLevel ? (
          <span className="text-white/90 font-medium">
            {renderPriceLevel(location.priceLevel)}
          </span>
        ) : null}
      </div>

      {/* Description */}
      <p className="text-xs text-white/90 leading-relaxed">
        {location.description}
      </p>
    </div>
  );
};

export default LocationCard;

