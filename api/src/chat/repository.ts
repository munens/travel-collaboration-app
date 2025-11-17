import {Knex} from 'knex';
import {BaseRepository, InternalServerError} from '../model';
import {ChatDatabaseError} from './errors';
import {logger} from '../middleware';

export class ChatRepository extends BaseRepository {

	constructor(knexClient: Knex) {
		super(knexClient, 'chat');
	}

	// TODO: Add repository methods here

	private handleDatabaseError(error: any, operation: string, context?: any): Error {
		if (this.isConnectionError(error)) {
			return new InternalServerError(`Database connection failed during ${operation}`);
		}
		
		if (this.isTimeoutError(error)) {
			return new InternalServerError(`Database operation timed out during ${operation}`);
		}
		
		logger.error('Unexpected database error', {
			operation,
			error: error.message,
			stack: error.stack,
			context
		});
		
		return new ChatDatabaseError(operation, error);
	}

	private isConnectionError(error: any): boolean {
		return error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT';
	}

	private isTimeoutError(error: any): boolean {
		return error.code === 'ETIMEOUT' || error.message?.includes('timeout');
	}
}

