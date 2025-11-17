import {BaseModule} from '../model';
import {Knex} from 'knex';
import {PlacesApiService} from './service';

export type {PlacesApiService} from './service.js';

export class PlacesApiModule extends BaseModule {
	service: PlacesApiService;

	init(_knexClient: Knex): void {
		this.service = new PlacesApiService();
	}
}

