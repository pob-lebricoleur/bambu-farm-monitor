import '../styles/index.scss';
import 'remixicon/fonts/remixicon.css';

import Application from "./Application";
import Home from "./Pages/Home";
import Settings from "./Pages/Settings";
import Setup from "./Pages/Setup";

(function () {
	const app = new Application([
		new Home(),
		new Settings(),
		new Setup()
	]);
	app.initialize();
})();

