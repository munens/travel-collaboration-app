import {Knex} from 'knex';
import {BaseRepository, InternalServerError} from '../model';
import {SessionDatabaseError} from './errors';
import {logger} from '../middleware';
import {User} from '../model/user';
import {UserSession} from '../model';
import {Session} from '@travel-collaboration-app/common/model';

export class SessionRepository extends BaseRepository {

	constructor(knexClient: Knex) {
		super(knexClient, 'sessions');
	}

	async findById(sessionId: string): Promise<Session | null> {
		try {
			const result = await this.knexClient(this.tableName)
				.where('id', sessionId)
				.whereNull('deletedAt')
				.first();
			
			return result || null;
		} catch (error) {
			throw this.handleDatabaseError(error, 'findById', {sessionId});
		}
	}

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
		
		return new SessionDatabaseError(operation, error);
	}

	private isConnectionError(error: any): boolean {
		return error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT';
	}

	private isTimeoutError(error: any): boolean {
		return error.code === 'ETIMEOUT' || error.message?.includes('timeout');
	}

	async createUser(name: string): Promise<User> {
		try {
			const [user] = await this.knexClient('users')
				.insert({
					name,
				})
				.returning('*');
			
			return user;
		} catch (error) {
			throw this.handleDatabaseError(error, 'createUser', {name});
		}
	}

	async createSession(sessionData: {
		center_latitude: number;
		center_longitude: number;
		bbox_min_latitude: number;
		bbox_max_latitude: number;
		bbox_min_longitude: number;
		bbox_max_longitude: number;
	}): Promise<Session> {
		try {
			const [session] = await this.knexClient('sessions')
				.insert({
					name: null,
					...sessionData,
				})
				.returning('*');
			
			return session;
		} catch (error) {
			throw this.handleDatabaseError(error, 'createSession', sessionData);
		}
	}

	async createUserSession(userId: string, sessionId: string): Promise<UserSession> {
		try {
			const [userSession] = await this.knexClient('users_sessions')
				.insert({
					userId,
					sessionId,
				})
				.returning('*');
			
			return userSession;
		} catch (error) {
			throw this.handleDatabaseError(error, 'createUserSession', {userId, sessionId});
		}
	}
}
