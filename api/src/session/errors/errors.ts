import {NotFoundError, InternalServerError} from '../../model/';

export class SessionNotFoundError extends NotFoundError {
	constructor(sessionId: string) {
		super(`Session with ID ${sessionId} not found`);
		this.name = 'SessionNotFoundError';
	}
}

export class SessionDatabaseError extends InternalServerError {
	constructor(operation: string, originalError?: Error) {
		super(`Database error during ${operation}`);
		this.name = 'SessionDatabaseError';
		if (originalError && originalError.stack) {
			Object.defineProperty(this, 'stack', {
				value: originalError.stack,
				writable: true,
				configurable: true
			});
		}
	}
}
