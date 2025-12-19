import { defineConfig } from 'vite'
import path from 'path'
import { fileURLToPath } from 'url'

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
})
