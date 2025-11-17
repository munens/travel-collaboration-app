import {Router, Request} from 'express';
import {SessionService} from './service';
import {BaseController} from '../model';
import {logControllerError, logControllerSuccess, validateRequestBody, validateRequestParams} from '../middleware';
import {createSessionBodySchema, sessionParamsSchema} from './schemas';

interface CreateSessionBody {
	placeId: string;
}

interface SessionParams {
	sessionId: string;
}

export class SessionController extends BaseController {
	readonly baseRoute = 'session';
	readonly router: Router = Router({mergeParams: true});

	constructor(
		protected readonly service: SessionService,
	) {
		super();

		this.initRoutes();
	}

	protected initRoutes(): void {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		this.router.post('/',
			validateRequestBody<Record<string, never>, any, CreateSessionBody>(createSessionBodySchema),
			async (req: Request<Record<string, never>, any, CreateSessionBody>, res, next) => {
				const startTime = Date.now();
				const operation = 'createSession';
				
				try {
					const {placeId} = req.body;
					const session = await this.service.createSession(placeId);
					
					logControllerSuccess('Successfully created session', {
						requestId: req.requestId,
						operation,
						duration: Date.now() - startTime,
						data: session
					});
					
					const successResponse = {
						success: true as const,
						data: session,
						meta: {
							requestId: req.requestId,
							timestamp: new Date().toISOString()
						}
					};
					res.status(201).json(successResponse);
				} catch (err) {
					logControllerError(err, {
						requestId: req.requestId,
						operation,
						body: req.body,
						duration: Date.now() - startTime
					});
					
					err.requestId = req.requestId;
					err.operation = operation;
					err.body = req.body;
					next(err);
				}
			});

		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		this.router.get('/:sessionId',
			validateRequestParams<SessionParams>(sessionParamsSchema),
			async (req: Request<SessionParams>, res, next) => {
				const startTime = Date.now();
				const operation = 'getSessionById';
				
				try {
					const {sessionId} = req.params;
					const session = await this.service.getSessionById(sessionId);
					
					logControllerSuccess('Successfully fetched session', {
						requestId: req.requestId,
						operation,
						duration: Date.now() - startTime,
						data: session
					});
					
					const successResponse = {
						success: true as const,
						data: session,
						meta: {
							requestId: req.requestId,
							timestamp: new Date().toISOString()
						}
					};
					res.status(200).json(successResponse);
				} catch (err) {
					logControllerError(err, {
						requestId: req.requestId,
						operation,
						params: req.params,
						duration: Date.now() - startTime
					});
					
					err.requestId = req.requestId;
					err.operation = operation;
					err.params = req.params;
					next(err);
				}
			});
	}
}
