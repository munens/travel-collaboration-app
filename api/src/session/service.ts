import {BaseService, InternalServerError} from '../model';
import {SessionRepository} from './repository';
import {faker} from '@faker-js/faker';
import {PlacesApiService} from '../places-api';
import {SessionNotFoundError} from './errors';
import {Session} from '@travel-collaboration-app/common/model';


export class SessionService extends BaseService {

	constructor(protected readonly repository: SessionRepository, protected readonly placesApiService: PlacesApiService) {
		super(repository);
	}
	
	private generateTravellerName(): string {
		const adjectives = [
			'Wanderlust',
			'Nomad',
			'Adventurous',
			'Roaming',
			'Exploring',
			'Globe',
			'Epic',
			'Bold',
			'Curious',
			'Daring',
			'Fearless',
			'Wild'
		];
		
		const nouns = [
			'Traveler',
			'Explorer',
			'Trekker',
			'Wanderer',
			'Journeyer',
			'Voyager',
			'Nomad',
			'Adventurer',
			'Seeker',
			'Pathfinder'
		];
		
		const adjective = faker.helpers.arrayElement(adjectives);
		const noun = faker.helpers.arrayElement(nouns);
		
		return `${adjective}${noun}`;
	}
	
	async createSession(googlePlaceId: string): Promise<Session> {
		try {
			const travellerName = this.generateTravellerName();
			
			const user = await this.repository.createUser(travellerName);
			
			const coordinates = await this.placesApiService.getPlaceCoordinates(googlePlaceId);
			
			const session = await this.repository.createSession(coordinates);
			
			await this.repository.createUserSession(user.id, session.id);
			
			return session;
		} catch (error) {
			throw new InternalServerError(
				`Failed to create session: ${error.message}`
			);
		}
	}

	async getSessionById(sessionId: string): Promise<Session> {
		try {
			const session = await this.repository.findById(sessionId);
			
			if (!session) {
				throw new SessionNotFoundError(sessionId);
			}
			
			return session;
		} catch (error) {
			if (error instanceof SessionNotFoundError) {
				throw error;
			}
			
			throw new InternalServerError(
				`Failed to retrieve session: ${error.message}`
			);
		}
	}
}
