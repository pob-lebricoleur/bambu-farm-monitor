import Navigo from 'navigo'
import Page from "./Pages/Page";

export default class Application {
	router: Navigo;
	pages: Page[];

	constructor(pages: Page[] = []) {
		this.router = new Navigo('/');
		this.pages = pages;
	}

	initialize() {
		for (const page of this.pages) {
			// console.log('Registering page:', page.constructor.name, '->', page.paths.join(','))

			page.setApplication(this);

			for (const path of page.paths) {
				this.router.on(path, () => {
					page.execute();
				});
			}
		}

		this.router.resolve();
	}
}
