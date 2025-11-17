import express from 'express';
import knex, {Knex} from 'knex';
import {corsHandler, errorHandler, requestLogger} from './middleware';
import {BaseModule} from './model';
import {DatabaseConfig} from './database-config';

export class Application {

	private knexClient: Knex;
	private app: express.Application = express();

	constructor(
    private readonly PORT: string,
    private readonly modules: ReadonlyArray<BaseModule>,
    private readonly databaseConfig: DatabaseConfig
	) {}

	init(): void {

		const {
			host,
			port,
			user,
			password,
			database,
			ssl
		} = this.databaseConfig;

		this.knexClient = knex({
			client: 'pg',
			connection: {
				host,
				port,
				user,
				password,
				database,
				ssl
			},
			pool: {
				min: 2,
				max: 10
			}
		});

		this.initAppLevelMiddleware();
		this.initModules();
		this.initRoutes();
		this.initErrorHandlingMiddleware();
		this.listen();
	}

	private initAppLevelMiddleware(): void {
		const middlewares = [
			corsHandler(),
			requestLogger(),
			express.json()
		];

		middlewares
			.forEach((middleware) => this.app.use(middleware));
	}

	private initModules(): void {
		this.modules
			.forEach((module) => module.init(this.knexClient));
	}

	private initRoutes(): void {
		this.modules
			.map((module: BaseModule) => module.controller)
			.filter((controller) => controller)
			.forEach((controller) => this.app.use(`/${controller.baseRoute}`, controller.router));
	}

	private initErrorHandlingMiddleware(): void {
		const middlewares = [
			errorHandler
		];

		middlewares
			.forEach((middleware) => this.app.use(middleware));
	}

	private listen(): void {
		this.app.listen(
			this.PORT,
			// eslint-disable-next-line no-console
			() => console.log(`app listening at ${this.PORT || 8090}`)
		);
	}
}
