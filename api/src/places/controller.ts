import {Router, Request} from 'express';
import {BaseController} from '../model';
import {logControllerError, logControllerSuccess, SuccessContext} from '../middleware';
import {PlacesApiService} from '../places-api';

interface PlacesQuery {
	query?: string;
}

export class PlacesController extends BaseController {
	readonly baseRoute = 'places';
	readonly router: Router = Router({mergeParams: true});

	constructor(protected readonly service: PlacesApiService) {
		super();
		this.initRoutes();
	}

	protected initRoutes(): void {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		this.router.get('/', async (req: Request<Record<string, never>, any, Record<string, never>, PlacesQuery>, res, next) => {
			const startTime = Date.now();
			const operation = 'searchPlaces';
			
			try {
				const {query} = req.query;

				if (!query) {
					const errorResponse = {
						success: false as const,
						error: {
							message: 'Query parameter is required',
							code: 'MISSING_QUERY'
						},
						meta: {
							requestId: req.requestId,
							timestamp: new Date().toISOString()
						}
					};
					res.status(400).json(errorResponse);
					return;
				}

				const places = await this.service.searchPlaces(query);
				
				logControllerSuccess('Successfully searched places', {
					requestId: req.requestId,
					operation,
					duration: Date.now() - startTime,
					query,
					resultsCount: places.length
				} as SuccessContext);
				
				const successResponse = {
					success: true as const,
					data: places,
					meta: {
						requestId: req.requestId,
						timestamp: new Date().toISOString(),
						count: places.length
					}
				};
				res.status(200).json(successResponse);
			} catch (err) {
				logControllerError(err, {
					requestId: req.requestId,
					operation,
					query: req.query,
					duration: Date.now() - startTime
				});
				
				err.requestId = req.requestId;
				err.operation = operation;
				next(err);
			}
		});
	}
}

