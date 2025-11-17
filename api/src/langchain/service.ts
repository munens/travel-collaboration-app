import {BaseService, InternalServerError} from '../model';
import {logger} from '../middleware';
import {ChatOpenAI} from '@langchain/openai';

import {Session} from '@travel-collaboration-app/common/model';
import {PlacesApiService} from '../places-api';
import {Client, PlaceInputType} from '@googlemaps/google-maps-services-js';
import {AIMessage, BaseMessage, HumanMessage} from '@langchain/core/messages';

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
	locations: LocationRecommendation[];
	conversationContext: string;
}

export class LangchainService extends BaseService {
	private model: ChatOpenAI;
	private conversationHistories: Map<string, BaseMessage[]>;
	private googlePlacesClient: Client;
	private googleApiKey: string;

	constructor() {
		super();
		const apiKey = process.env.OPENAI_API_KEY || '';
		
		if (!apiKey) {
			logger.error('OPENAI_API_KEY is not set in environment variables');
		}
		
		this.model = new ChatOpenAI({
			modelName: 'gpt-4o',
			temperature: 0.7,
			openAIApiKey: apiKey,
		});
		
		this.conversationHistories = new Map();
		this.googlePlacesClient = new Client({});
		this.googleApiKey = process.env.GOOGLE_PLACES_API_KEY || '';
	}

	private getOrCreateHistory(sessionId: string): BaseMessage[] {
		if (!this.conversationHistories.has(sessionId)) {
			this.conversationHistories.set(sessionId, []);
		}
		return this.conversationHistories.get(sessionId)!;
	}

	async getLocationRecommendations(
		userMessage: string,
		session: Session
	): Promise<RecommendationResponse> {
		try {
			logger.info('Getting location recommendations', {
				userMessage,
				sessionId: session.id,
				bounds: {
					center: {
						lat: session.center_latitude,
						lng: session.center_longitude,
					},
					bbox: {
						minLat: session.bbox_min_latitude,
						maxLat: session.bbox_max_latitude,
						minLng: session.bbox_min_longitude,
						maxLng: session.bbox_max_longitude,
					}
				}
			});

			const history = this.getOrCreateHistory(session.id);
			
			const systemPrompt = `You are a knowledgeable travel assistant helping users find places in a specific geographic area.

GEOGRAPHIC BOUNDS:
- Center: ${session.center_latitude}, ${session.center_longitude}
- Bounding Box:
  * Min Latitude: ${session.bbox_min_latitude}
  * Max Latitude: ${session.bbox_max_latitude}
  * Min Longitude: ${session.bbox_min_longitude}
  * Max Longitude: ${session.bbox_max_longitude}

IMPORTANT INSTRUCTIONS:
1. Only recommend places within or very close to the specified geographic bounds
2. Provide specific, real places with accurate information
3. Include the place name, full address, and coordinates
4. Explain why each place matches the user's request
5. Consider the conversation history for follow-up questions
6. If the user refines their query (e.g., budget, cuisine type), filter from previous recommendations or provide new ones
7. Attempt to list as many places as possible

Return your response as a JSON array with this structure:
[
  {
    "name": "Place Name",
    "address": "Full address",
    "latitude": number,
    "longitude": number,
    "description": "Why this place suits the user's request and what makes it special",
    "searchQuery": "Name + Address for Google Places search"
  }
]

Be conversational but always end with the JSON array of recommendations.`;

			// Build messages array with system prompt, history, and new message
			const messages: BaseMessage[] = [
				new HumanMessage(systemPrompt),
				...history,
				new HumanMessage(userMessage)
			];

			const response = await this.model.invoke(messages);

			logger.info('Received LLM response', {
				sessionId: session.id,
				response: response.content
			});

			// Store the conversation in history
			history.push(new HumanMessage(userMessage));
			history.push(new AIMessage(response.content.toString()));

			// Extract JSON from response
			const locations = await this.parseLocationsFromResponse(response.content.toString());
			
			// Enrich with Google Places data
			const enrichedLocations = await this.enrichWithGooglePlaces(locations);

			return {
				locations: enrichedLocations,
				conversationContext: response.content.toString()
			};
		} catch (error) {
			logger.error('Error getting location recommendations', {
				error: error.message,
				stack: error.stack,
				userMessage,
				sessionId: session.id
			});

			throw new InternalServerError(
				`Failed to get location recommendations: ${error.message}`
			);
		}
	}

	private async parseLocationsFromResponse(response: string): Promise<LocationRecommendation[]> {
		try {
			// Try to extract JSON array from the response
			const jsonMatch = response.match(/\[[\s\S]*\]/);
			
			if (!jsonMatch) {
				logger.warn('No JSON array found in response', {response});
				return [];
			}

			const parsed = JSON.parse(jsonMatch[0]);
			return parsed.map((loc: any) => ({
				name: loc.name,
				address: loc.address,
				latitude: loc.latitude,
				longitude: loc.longitude,
				description: loc.description,
				searchQuery: loc.searchQuery
			}));
		} catch (error) {
			logger.error('Error parsing locations from response', {
				error: error.message,
				response
			});
			return [];
		}
	}

	private async enrichWithGooglePlaces(
		locations: LocationRecommendation[]
	): Promise<LocationRecommendation[]> {
		const enrichedLocations: LocationRecommendation[] = [];

		for (const location of locations) {
			try {
				// Search for the place using name and address
				const searchQuery = location.searchQuery || `${location.name} ${location.address}`;
				
				const searchResponse = await this.googlePlacesClient.findPlaceFromText({
					params: {
						input: searchQuery,
						inputtype: PlaceInputType.textQuery,
						fields: ['place_id', 'name', 'rating', 'user_ratings_total', 'price_level', 'geometry'],
						key: this.googleApiKey,
					},
				});

				if (searchResponse.data.status === 'OK' && searchResponse.data.candidates.length > 0) {
					const place = searchResponse.data.candidates[0];
					
					enrichedLocations.push({
						...location,
						placeId: place.place_id,
						rating: place.rating,
						reviewCount: place.user_ratings_total,
						priceLevel: place.price_level,
						// Update coordinates if Google has more accurate data
						latitude: place.geometry?.location?.lat || location.latitude,
						longitude: place.geometry?.location?.lng || location.longitude,
					});
				} else {
					// If no match found, keep original data
					enrichedLocations.push(location);
				}
			} catch (error) {
				logger.warn('Error enriching location with Google Places', {
					error: error.message,
					location: location.name
				});
				// Keep original location if enrichment fails
				enrichedLocations.push(location);
			}
		}

		return enrichedLocations;
	}

	clearSessionHistory(sessionId: string): void {
		this.conversationHistories.delete(sessionId);
		logger.info('Cleared conversation history', {sessionId});
	}
}

