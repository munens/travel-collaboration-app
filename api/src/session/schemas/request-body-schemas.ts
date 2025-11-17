import Joi from 'joi';

export const createSessionBodySchema = Joi.object({
	placeId: Joi.string()
		.min(1)
		.required()
		.messages({
			'string.empty': 'placeId cannot be empty',
			'string.min': 'placeId must be at least 1 character',
			'any.required': 'placeId is required'
		})
});

