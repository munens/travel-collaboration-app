import {BaseModule} from '../model';
import {LangchainService} from './service';

export class LangchainModule extends BaseModule {
	service: LangchainService;
	
	init(): void {
		this.service = new LangchainService();
	}
}

export {LangchainService} from './service';
export type {LocationRecommendation, RecommendationResponse} from './service';

