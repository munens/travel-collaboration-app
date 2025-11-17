import Joi from 'joi';

export const sessionParamsSchema = Joi.object({
	sessionId: Joi.string()
		.uuid()
		.required()
		.messages({
			'string.guid': 'sessionId must be a valid UUID',
			'any.required': 'sessionId is required'
		})
});
