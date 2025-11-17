import Joi from 'joi';

export const placesQuerySchema = Joi.object({
	query: Joi.string()
		.min(1)
		.max(200)
		.required()
		.messages({
			'string.empty': 'Query parameter cannot be empty',
			'string.min': 'Query must be at least 1 character',
			'string.max': 'Query must not exceed 200 characters',
			'any.required': 'Query parameter is required'
		})
});

