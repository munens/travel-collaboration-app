import {BaseModule} from '../model';
import {Knex} from 'knex';

import {PlacesController} from './controller';
import {PlacesApiModule} from '../places-api';

export class PlacesModule extends BaseModule {
	init(knexClient: Knex): void {
		const placesApiModule = new PlacesApiModule();
		placesApiModule.init(knexClient);
		this.controller = new PlacesController(placesApiModule.service);
	}
}

