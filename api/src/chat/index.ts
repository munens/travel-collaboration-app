import {ChatRepository} from './repository';
import {BaseModule} from '../model';
import {Knex} from 'knex';
import {ChatService} from './service';
import {ChatController} from './controller';
import {ChatGptModule} from '../chat-gpt';
import {LangchainModule} from '../langchain';
import {SessionRepository} from '../session/repository';

export class ChatModule extends BaseModule {
	private service: ChatService;
	private repository: ChatRepository;
	
	init(knexClient: Knex): void {
		const chatGptModule = new ChatGptModule();
		chatGptModule.init();
		
		const langchainModule = new LangchainModule();
		langchainModule.init();
		
		this.repository = new ChatRepository(knexClient);
		const sessionRepository = new SessionRepository(knexClient);
		
		this.service = new ChatService(
			this.repository,
			chatGptModule.service,
			langchainModule.service,
			sessionRepository
		);
		this.controller = new ChatController(this.service);
	}
}

