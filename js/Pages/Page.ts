import Application from "../Application";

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
		this.container = document.body;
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

	}

	protected render() {

	}

	protected initialize() {
		// Initialize function is triggered after the page is rendered
	}

	protected addEventListeners(){

	}
}
