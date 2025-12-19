import Page from "./Page";

export default class Home extends Page {
	protected _paths: string[] = ['/', '/home'];
	path = '/';

	render() {
		this.container.innerHTML = `
			<div class="container">
        <header>
            <h1>Bambu Labs Farm Monitor</h1>
            <div class="header-controls">
                <div class="status-bar">
                    <span class="status-item">
                        <span class="status-dot" id="status-indicator"></span>
                        <span id="status-text">Connecting...</span>
                    </span>
                </div>
                <div class="layout-controls">
                    <span class="layout-label">Layout:</span>
                    <button onclick="applyLayout('auto')" class="layout-btn" data-layout="auto" title="Auto Grid">
                        <div class="layout-icon auto-icon">
                            <div class="icon-grid">
                                <span></span><span></span>
                                <span></span><span></span>
                            </div>
                        </div>
                    </button>
                    <button onclick="applyLayout('1x1')" class="layout-btn" data-layout="1x1" title="1 Column">
                        <div class="layout-icon single-icon">
                            <div class="icon-grid">
                                <span></span>
                            </div>
                        </div>
                    </button>
                    <button onclick="applyLayout('2x1')" class="layout-btn" data-layout="2x1" title="2 Columns">
                        <div class="layout-icon two-col-icon">
                            <div class="icon-grid">
                                <span></span><span></span>
                            </div>
                        </div>
                    </button>
                    <button onclick="applyLayout('2x2')" class="layout-btn" data-layout="2x2" title="2x2 Grid">
                        <div class="layout-icon grid-2x2-icon">
                            <div class="icon-grid">
                                <span></span><span></span>
                                <span></span><span></span>
                            </div>
                        </div>
                    </button>
                    <button onclick="applyLayout('3x1')" class="layout-btn" data-layout="3x1" title="3 Columns">
                        <div class="layout-icon three-col-icon">
                            <div class="icon-grid">
                                <span></span><span></span><span></span>
                            </div>
                        </div>
                    </button>
                    <button onclick="applyLayout('4x1')" class="layout-btn" data-layout="4x1" title="4 Columns">
                        <div class="layout-icon four-col-icon">
                            <div class="icon-grid">
                                <span></span><span></span><span></span><span></span>
                            </div>
                        </div>
                    </button>
                    <button onclick="resetLayout()" class="reset-btn" title="Reset to default">🔄</button>
                </div>
                
                <a href="/settings" class="settings-btn" title="Settings" data-navigo>⚙</a>
            </div>
        </header>

        <main class="grid-container" id="printers-grid">
            <!-- Printer cards will be dynamically generated here -->
        </main>

        <footer>
            <p>Powered by go2rtc • v3.3.9</p>
        </footer>
    </div>
		`;
	}
}
