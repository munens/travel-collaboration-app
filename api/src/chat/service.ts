import {BaseService, InternalServerError} from '../model';
import {ChatRepository} from './repository';
import {ChatGptService} from '../chat-gpt';
import {LangchainService, LocationRecommendation} from '../langchain';
import {SessionRepository} from '../session/repository';
import {logger} from '../middleware';

export class ChatService extends BaseService {

	constructor(
		protected readonly repository: ChatRepository,
		protected readonly chatGptService: ChatGptService,
		protected readonly langchainService: LangchainService,
		protected readonly sessionRepository: SessionRepository
	) {
		super(repository);
	}

	async sendMessage(message: string, sessionId: string): Promise<{
		success: boolean;
		message?: string;
		feedback?: string;
		isValidFormat: boolean;
		locations?: LocationRecommendation[];
		conversationContext?: string;
		userQuestion?: string;
	}> {
		try {
			// Validate message format using ChatGPT
			const validation = await this.chatGptService.validateMessageFormat(message);
			
			if (!validation.isValid) {
				return {
					success: false,
					userQuestion: message,
					isValidFormat: false,
					feedback: validation.feedback || 'Please ask about places, activities, or venues in the area. For example: "What are the best Italian restaurants here?" or "What are the best rooftop bars for a night cap?"'
				};
			}
			
			// Fetch session data to get location bounds
			const session = await this.sessionRepository.findById(sessionId);
			
			if (!session) {
				logger.error('Session not found', {sessionId});
				throw new InternalServerError('Session not found');
			}
			
			logger.info('Processing valid message with session location', {
				message,
				sessionId,
				location: {
					center: {
						lat: session.center_latitude,
						lng: session.center_longitude
					}
				}
			});
			
			// Get location recommendations using LangChain
			const recommendations = await this.langchainService.getLocationRecommendations(
				message,
				session
			);
			
			return {
				success: true,
				isValidFormat: true,
				locations: recommendations.locations,
				conversationContext: recommendations.conversationContext,
				userQuestion: message,
				message: `Found ${recommendations.locations.length} location${recommendations.locations.length !== 1 ? 's' : ''} matching your request.`
			};
		} catch (error) {
			logger.error('Error in sendMessage', {
				error: error.message,
				stack: error.stack,
				message,
				sessionId
			});
			
			throw new InternalServerError(
				`Failed to send message: ${error.message}`
			);
		}
	}
}

