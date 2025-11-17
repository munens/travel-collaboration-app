import {BaseService, InternalServerError} from '../model';
import {logger} from '../middleware';
import OpenAI from 'openai';

export class ChatGptService extends BaseService {
	private client: OpenAI;

	constructor() {
		super();
		const apiKey = process.env.OPENAI_API_KEY || '';
		
		if (!apiKey) {
			logger.error('OPENAI_API_KEY is not set in environment variables');
		}
		
		this.client = new OpenAI({
			apiKey
		});
	}

	async validateMessageFormat(message: string): Promise<{
		isValid: boolean;
		feedback?: string;
	}> {
		try {
			logger.info('Validating message format with ChatGPT', {message});

			const systemPrompt = `You are a message validator for a travel recommendation chat application.

Users should ask questions about places, activities, or venues in a specific geographic area. Valid questions include:
- Asking about restaurants/food places (e.g., "What are the best Italian restaurants here?")
- Asking about activities/entertainment (e.g., "What are the best comedy clubs here?")
- Asking about bars/nightlife (e.g., "What are the best rooftop bars here?")
- Asking about viewpoints/attractions (e.g., "What are the best viewpoints here?")
- Questions can include specific criteria like cuisine type, budget, opening hours, ambiance, etc.

Your task:
1. Determine if the message is asking about a place, activity, or venue in a geographic area
2. Respond ONLY with a JSON object in this exact format:
   {"isValid": true} - if the message is a valid question about places/activities
   {"isValid": false, "feedback": "explanation"} - if the message is not valid

Invalid messages include:
- Greetings like "Hi", "Hello", "Hey"
- General conversation not related to finding places
- Vague requests without asking about a specific type of place or activity

Be strict but reasonable. The message should clearly be asking about finding a place or activity.`;

			const response = await this.client.chat.completions.create({
				model: 'gpt-4o-mini',
				messages: [
					{role: 'system', content: systemPrompt},
					{role: 'user', content: message}
				],
				temperature: 0.3,
				max_tokens: 150,
				response_format: {type: 'json_object'}
			});

			const content = response.choices[0]?.message?.content;
			
			if (!content) {
				throw new InternalServerError('No response from ChatGPT');
			}

			const result = JSON.parse(content);
			
			logger.info('Message validation completed', {
				message,
				result
			});

			return result;
		} catch (error) {
			logger.error('Error validating message format', {
				error: error.message,
				stack: error.stack,
				message
			});

			throw new InternalServerError(
				`Failed to validate message format: ${error.message}`
			);
		}
	}
}

