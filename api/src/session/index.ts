import {SessionRepository} from './repository';
import {BaseModule} from '../model';
import {Knex} from 'knex';
import {SessionService} from './service';
import {SessionController} from './controller';
import {PlacesApiModule} from '../places-api';

export class SessionModule extends BaseModule {
	private service: SessionService;
	private repository: SessionRepository;
	
	init(knexClient: Knex): void {
		const placesApiModule = new PlacesApiModule();
		placesApiModule.init(knexClient);
		
		this.repository = new SessionRepository(knexClient);
		this.service = new SessionService(this.repository, placesApiModule.service);
		this.controller = new SessionController(this.service);
	}
}
