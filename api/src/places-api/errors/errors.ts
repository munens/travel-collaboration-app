import {InternalServerError, BadRequestError} from '../../model/';

export class PlacesAPIError extends InternalServerError {
	constructor(message: string, originalError?: Error) {
		super(`Google Places API error: ${message}`);
		this.name = 'PlacesAPIError';
		if (originalError && originalError.stack) {
			Object.defineProperty(this, 'stack', {
				value: originalError.stack,
				writable: true,
				configurable: true
			});
		}
	}
}

export class InvalidQueryError extends BadRequestError {
	constructor(message?: string) {
		super(message || 'Search query is required and must be a non-empty string');
		this.name = 'InvalidQueryError';
	}
}

