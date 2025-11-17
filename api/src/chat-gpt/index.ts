import {BaseModule} from '../model';
import {ChatGptService} from './service';

export class ChatGptModule extends BaseModule {
	service: ChatGptService;
	
	init(): void {
		this.service = new ChatGptService();
	}
}

export {ChatGptService} from './service';

