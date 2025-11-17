import {Router, Request} from 'express';
import {ChatService} from './service';
import {BaseController} from '../model';
import {logControllerError, logControllerSuccess, validateRequestBody, logger} from '../middleware';
import {sendMessageBodySchema} from './schemas';

interface SendMessageBody {
	message: string;
	sessionId: string;
}

export class ChatController extends BaseController {
	readonly baseRoute = 'chat';
	readonly router: Router = Router({mergeParams: true});

	constructor(
		protected readonly service: ChatService,
	) {
		super();

		this.initRoutes();
	}

	protected initRoutes(): void {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		this.router.post('/message',
			validateRequestBody<Record<string, never>, any, SendMessageBody>(sendMessageBodySchema),
			async (req: Request<Record<string, never>, any, SendMessageBody>, res, next) => {
				const startTime = Date.now();
				const operation = 'sendMessage';
				
				try {
					const {message, sessionId} = req.body;
					const result = await this.service.sendMessage(message, sessionId);
					
					logControllerSuccess('Successfully processed message', {
						requestId: req.requestId,
						operation,
						duration: Date.now() - startTime,
						data: result
					});
					
					const successResponse = {
						success: true as const,
						data: result,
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
						body: req.body,
						duration: Date.now() - startTime
					});
					
					err.requestId = req.requestId;
					err.operation = operation;
					err.body = req.body;
					next(err);
				}
			});
	}
}

