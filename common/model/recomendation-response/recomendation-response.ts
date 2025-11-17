export interface LocationRecommendation {
	name: string;
	address: string;
	latitude: number;
	longitude: number;
	description: string;
	searchQuery?: string;
	placeId?: string;
	rating?: number;
	reviewCount?: number;
	priceLevel?: number;
}

export interface RecommendationResponse {
	success: boolean;
	isValidFormat: boolean;
	locations: LocationRecommendation[];
	conversationContext: string;
	userQuestion: string;
	message: string;
	feedback?: string;
}