import {defineConfig} from 'vite'
import path from 'path'
import {fileURLToPath} from 'url'
import Handlebars from "handlebars";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename);

export default defineConfig({
	root: 'www', // racine du projet
	base: './',
	build: {
		outDir: 'dist', // dossier final compilé
		emptyOutDir: true,
		rollupOptions: {
			input: path.resolve(__dirname, 'www/index.html'),
		},
	},
	resolve: {
		alias: {
			'@js': path.resolve(__dirname, 'js'),
			'@styles': path.resolve(__dirname, 'styles'),
		},
	},
	plugins: [
		{
			name: 'vite-handlebars-raw',
			transform(code, id) {
				if (!id.endsWith('.hbs')) {
					return
				}

				const compiled = Handlebars.precompile(code)

				return {
					code: `
						import Handlebars from 'handlebars/runtime';
						export default Handlebars.template(${compiled});
				    `,
					map: null
				}
			}
		}
	]
})
