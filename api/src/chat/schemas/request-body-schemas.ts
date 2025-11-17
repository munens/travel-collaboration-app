import Joi from 'joi';

export const sendMessageBodySchema = Joi.object({
	message: Joi.string()
		.min(1)
		.max(2000)
		.required()
		.messages({
			'string.empty': 'message cannot be empty',
			'string.min': 'message must be at least 1 character',
			'string.max': 'message must not exceed 2000 characters',
			'any.required': 'message is required'
		}),
	sessionId: Joi.string()
		.uuid()
		.required()
		.messages({
			'string.guid': 'sessionId must be a valid UUID',
			'any.required': 'sessionId is required'
		})
});
