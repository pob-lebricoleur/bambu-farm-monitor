import Page from "./Page";

export default class Settings extends Page {
	path = '/settings';

	render() {
		this.container.innerHTML = `
			<div class="container">
        <header>
            <h1>⚙️ Printer Configuration</h1>
            <div class="header-actions">
            	<a href="/" class="btn btn-secondary" data-navigo>← Back to Cameras</a>
            </div>
        </header>

        <main class="settings-container">
            <div class="settings-info">
                <p>Update printer IP addresses and access codes. Changes will be applied immediately and streams will reconnect.</p>
            </div>

            <div id="printers-config">
                <!-- Printer config forms will be loaded here -->
            </div>

            <div class="actions">
                <button onclick="saveAll()" class="btn btn-primary">💾 Save All Changes</button>
                <button onclick="reloadConfig()" class="btn btn-secondary">🔄 Reload Configuration</button>
            </div>

            <div class="backup-section">
                <h3>📦 Backup & Restore</h3>
                <p class="backup-info">Export your printer configuration to backup or transfer to another system. Import a previously exported configuration file.</p>
                <div class="backup-actions">
                    <button onclick="exportConfig()" class="btn btn-backup">📥 Export Configuration</button>
                    <button onclick="document.getElementById('import-file').click()" class="btn btn-backup">📤 Import Configuration</button>
                    <input type="file" id="import-file" accept=".json" style="display: none" onchange="importConfig(event)">
                </div>
            </div>

            <div id="status-message" class="status-message hidden"></div>
        </main>

        <footer>
            <p>Bambu Labs Farm Monitor v2.0</p>
        </footer>
    </div>
		`;
	}
}
