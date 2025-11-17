import {NotFoundError, InternalServerError} from '../../model/';

export class ChatNotFoundError extends NotFoundError {
	constructor(chatId: string) {
		super(`Chat with ID ${chatId} not found`);
		this.name = 'ChatNotFoundError';
	}
}

export class ChatDatabaseError extends InternalServerError {
	constructor(operation: string, originalError?: Error) {
		super(`Database error during ${operation}`);
		this.name = 'ChatDatabaseError';
		if (originalError && originalError.stack) {
			Object.defineProperty(this, 'stack', {
				value: originalError.stack,
				writable: true,
				configurable: true
			});
		}
	}
}

