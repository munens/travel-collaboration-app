import {BaseService, InternalServerError} from '../model';
import {PlacesAPIError, InvalidQueryError} from './errors';
import {Client, PlaceAutocompleteType} from '@googlemaps/google-maps-services-js';
import {logger} from '../middleware';
import {PlaceSuggestion} from '@travel-collaboration-app/common/model';

export interface CityCoordinates {
	center_latitude: number;
	center_longitude: number;
	bbox_min_latitude: number;
	bbox_max_latitude: number;
	bbox_min_longitude: number;
	bbox_max_longitude: number;
}

export class PlacesApiService extends BaseService {
	private client: Client;
	private apiKey: string;

	constructor() {
		super();
		this.client = new Client({});
		this.apiKey = process.env.GOOGLE_PLACES_API_KEY || '';
		
		if (!this.apiKey) {
			logger.error('GOOGLE_PLACES_API_KEY is not set in environment variables');
		}
	}

	async searchPlaces(query: string): Promise<PlaceSuggestion[]> {
		// Validate query
		if (!query || typeof query !== 'string' || query.trim().length === 0) {
			throw new InvalidQueryError();
		}

		if (!this.apiKey) {
			throw new PlacesAPIError('API key is not configured');
		}

		try {
			logger.info('Searching places', {query});

			const response = await this.client.placeAutocomplete({
				params: {
					input: query,
					types: PlaceAutocompleteType.cities,
					key: this.apiKey,
				},
			});

			if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
				throw new PlacesAPIError(
					`API returned status: ${response.data.status}`,
				);
			}

			// MapDashboard results to simplified format
			const suggestions: PlaceSuggestion[] = response.data.predictions.map(
				(prediction) => ({
					description: prediction.description,
					placeId: prediction.place_id,
					mainText: prediction.structured_formatting.main_text,
					secondaryText: prediction.structured_formatting.secondary_text,
				})
			);

			logger.info('Places search completed', {
				query,
				resultsCount: suggestions.length
			});

			return suggestions;
		} catch (error) {
			if (error instanceof PlacesAPIError || error instanceof InvalidQueryError) {
				throw error;
			}

			logger.error('Unexpected error in places search', {
				error: error.message,
				stack: error.stack,
				query
			});

			throw new InternalServerError(
				`Failed to search places: ${error.message}`
			);
		}
	}

	async getPlaceCoordinates(placeId: string): Promise<CityCoordinates> {
		// Validate placeId
		if (!placeId || typeof placeId !== 'string' || placeId.trim().length === 0) {
			throw new InvalidQueryError('Place ID is required and must be a non-empty string');
		}

		if (!this.apiKey) {
			throw new PlacesAPIError('API key is not configured');
		}

		try {
			logger.info('Fetching place coordinates', {placeId});

			const response = await this.client.placeDetails({
				params: {
					place_id: placeId,
					fields: ['geometry'],
					key: this.apiKey,
				},
			});

			if (response.data.status !== 'OK') {
				throw new PlacesAPIError(
					`API returned status: ${response.data.status}`,
				);
			}

			const geometry = response.data.result?.geometry;
			
			if (!geometry?.location || !geometry?.viewport) {
				throw new PlacesAPIError('Coordinates not found for the specified place');
			}

			const coordinates: CityCoordinates = {
				center_latitude: geometry.location.lat,
				center_longitude: geometry.location.lng,
				bbox_min_latitude: geometry.viewport.southwest.lat,
				bbox_max_latitude: geometry.viewport.northeast.lat,
				bbox_min_longitude: geometry.viewport.southwest.lng,
				bbox_max_longitude: geometry.viewport.northeast.lng,
			};

			logger.info('Place coordinates fetched successfully', {
				placeId,
				coordinates
			});

			return coordinates;
		} catch (error) {
			if (error instanceof PlacesAPIError || error instanceof InvalidQueryError) {
				throw error;
			}

			logger.error('Unexpected error in fetching place coordinates', {
				error: error.message,
				stack: error.stack,
				placeId
			});

			throw new InternalServerError(
				`Failed to fetch place coordinates: ${error.message}`
			);
		}
	}
}

