import Application from "../Application";
import Handlebars from 'handlebars/runtime'

export default abstract class Page {
	protected _paths: string[] = [];
	application: Application | undefined;

	container: HTMLElement;
	path: string = '/';

	get paths() {
		return [
			this.path,
			...this._paths
		];
	}

	constructor() {
		this.container = document.querySelector('main') as HTMLElement;
	}

	setApplication(application: Application) {
		this.application = application;
	}

	execute() {
		this.configure();

		this.render();
		this.initialize();
		this.addEventListeners();
	}

	protected configure() {
		this.registerPartials();
	}

	protected render() {

	}

	protected initialize() {
		// Initialize function is triggered after the page is rendered
	}

	protected addEventListeners() {

	}

	protected registerPartials() {
		const partials = import.meta.glob('../../templates/partials/*.hbs', {
			eager: true,
		})

		Object.entries(partials).forEach(([path, mod]) => {
			const name = path
				.split('/')
				.pop()!
				.replace(/\.hbs$/, '')

			Handlebars.registerPartial(
				name,
				(mod as { default: Handlebars.TemplateDelegate }).default
			)
		});
	}
}
