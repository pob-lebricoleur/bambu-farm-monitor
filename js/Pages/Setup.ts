import Page from "./Page";

export default class Setup extends Page {
	path = '/setup';

	currentStep: number = 1;
	printerCount: number = 1;
	maxSteps: number = 1;

	components = {
		buttons: {
			previous: null as HTMLButtonElement | null,
			next: null as HTMLButtonElement | null
		}
	};

	constructor() {
		super();
	}

	protected configure() {
		this.currentStep = 1;
		this.printerCount = 4;
		this.maxSteps = 3;
	}

	protected render() {
		this.container.innerHTML = `
			<div class="setup-container">
        <div class="setup-header">
            <h1>Welcome to Bambu Farm Monitor</h1>
            <p>Let's get your printers configured</p>
        </div>

        <div class="step-indicator">
            <div class="step active" data-step="1">
                <div class="step-number">1</div>
                <span>Printers</span>
            </div>
            <div class="step" data-step="2">
                <div class="step-number">2</div>
                <span>Configure</span>
            </div>
            <div class="step" data-step="3">
                <div class="step-number">3</div>
                <span>Complete</span>
            </div>
        </div>

        <div class="wizard-content">
            <!-- Step 1: Select number of printers -->
            <div class="wizard-step active" data-step="1">
                <div class="help-text">
                    <h4>How many printers do you have?</h4>
                    <p>Select the number of Bambu Labs printers you want to monitor (1-4)</p>
                </div>

                <div class="printer-count-selector">
                    <div class="count-option" data-count="1">
                        <div class="count-number">1</div>
                        <div>Printer</div>
                    </div>
                    <div class="count-option" data-count="2">
                        <div class="count-number">2</div>
                        <div>Printers</div>
                    </div>
                    <div class="count-option" data-count="3">
                        <div class="count-number">3</div>
                        <div>Printers</div>
                    </div>
                    <div class="count-option selected" data-count="4">
                        <div class="count-number">4</div>
                        <div>Printers</div>
                    </div>
                </div>

                <div class="import-option">
                    <p>Or import an existing configuration:</p>
                    <button class="btn btn-secondary" onclick="document.getElementById('setup-import-file').click()">📤 Import Configuration File</button>
                    <input type="file" id="setup-import-file" accept=".json" style="display: none">
                    <div id="import-status" class="import-status"></div>
                </div>
            </div>

            <!-- Step 2: Configure printers -->
            <div class="wizard-step" data-step="2">
                <div class="help-text">
                    <h4>Finding Your Printer Information</h4>
                    <ul>
                        <li><strong>IP Address:</strong> Check your printer's screen or router's DHCP table</li>
                        <li><strong>Access Code:</strong> Printer Settings → Network → LAN Mode MQTT (8-digit code)</li>
                        <li><strong>Serial Number:</strong> Printer Settings → Device → Device Info (starts with 01P)</li>
                    </ul>
                </div>

                <div class="printer-forms" id="printer-forms"></div>
            </div>

            <!-- Step 3: Completion -->
            <div class="wizard-step" data-step="3">
                <div class="completion-message">
                    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="50" r="45" stroke="#66bb6a" stroke-width="5"/>
                        <path d="M30 50 L45 65 L70 35" stroke="#66bb6a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <h2>Setup Complete!</h2>
                    <p>Your printers have been configured successfully.</p>
                    <p>Redirecting to dashboard...</p>
                    <div class="spinner" style="margin-top: 20px;"></div>
                </div>
            </div>
        </div>

        <div class="wizard-actions">
            <button class="btn btn-secondary" id="btn-back" style="visibility: hidden;">Back</button>
            <button class="btn btn-primary" id="btn-next">Next</button>
        </div>
    </div>
		`;
	}

	protected initialize() {
		this.components.buttons.previous = this.container.querySelector<HTMLButtonElement>('#btn-back');
		this.components.buttons.next = this.container.querySelector<HTMLButtonElement>('#btn-next');

		this.updateStepIndicator();
	}

	updateStepIndicator() {
		this.container.querySelectorAll<HTMLElement>('.step').forEach((step) => {
			const stepNum = parseInt(step.dataset.step || '0');

			step.classList.remove('active', 'completed');

			if (stepNum < this.currentStep) {
				step.classList.add('completed');
			} else if (stepNum === this.currentStep) {
				step.classList.add('active');
			}
		});

		this.container.querySelectorAll('.wizard-step').forEach(step => {
			step.classList.remove('active');
		});

		const currentStep = this.container.querySelector(`.wizard-step[data-step="${this.currentStep.toString()}"]`);
		if (currentStep) {
			currentStep.classList.add('active');
		}

		if (this.components.buttons.previous) {
			this.components.buttons.previous.style.visibility = this.currentStep > 1 && this.currentStep < this.maxSteps ? 'visible' : 'hidden';
		}

		if (this.components.buttons.next) {
			this.components.buttons.next.textContent = this.currentStep === 2 ? 'Complete Setup' : 'Next';
			this.components.buttons.next.style.display = this.currentStep === this.maxSteps ? 'none' : 'block';
		}
	}

	protected addEventListeners() {
		this.components.buttons.previous?.addEventListener('click', () => {
			if (this.currentStep > 1) {
				this.currentStep--;
				this.updateStepIndicator();
			}
		});

		this.components.buttons.next?.addEventListener('click', async () => {
			if (this.currentStep === 1) {
				// Generate forms for selected number of printers
				this.generatePrinterForms();
				this.currentStep++;
				this.updateStepIndicator();
			} else if (this.currentStep === 2) {
				// Save configuration and proceed
				if (await this.saveConfiguration()) {
					this.currentStep++;
					this.updateStepIndicator();

					// Redirect to dashboard after 3 seconds
					setTimeout(() => {
						this.application?.router.navigate('/');
					}, 3000);
				}
			}
		});

		this.container.querySelectorAll<HTMLElement>('.count-option').forEach((option) => {
			option?.addEventListener('click', (e: MouseEvent) => {
				const target = e.target as HTMLElement;

				document.querySelectorAll('.count-option').forEach(o => o.classList.remove('selected'));
				option.classList.add('selected');
				this.printerCount = parseInt(target.dataset.count || '0');
			});
		});

		this.container.querySelector<HTMLButtonElement>('#setup-import-file')?.addEventListener('change', (e: Event) => {
			this.importSetupConfig(e as InputEvent);
		})
	}

	generatePrinterForms() {
		const container = this.container.querySelector('#printer-forms');

		if (!container) return;

		container.innerHTML = '';

		for (let i = 1; i <= this.printerCount; i++) {
			const formCard = document.createElement('div');
			formCard.className = 'printer-form-card';
			formCard.innerHTML = `
                    <h3>Printer ${i}</h3>
                    <div class="form-group">
                        <label>Printer Name</label>
                        <input type="text" id="name-${i}" value="Printer ${i}" placeholder="My Printer">
                        <small>Friendly name for this printer</small>
                    </div>
                    <div class="form-group">
                        <label>IP Address *</label>
                        <input type="text" id="ip-${i}" placeholder="192.168.1.100" required>
                        <small>Local network IP address of the printer</small>
                    </div>
                    <div class="form-group">
                        <label>Access Code *</label>
                        <input type="text" id="code-${i}" placeholder="12345678" maxlength="8" required>
                        <small>8-digit MQTT access code from printer settings</small>
                    </div>
                    <div class="form-group">
                        <label>Serial Number (Optional)</label>
                        <input type="text" id="serial-${i}" placeholder="01P00A411800001">
                        <small>Required for real-time status monitoring</small>
                    </div>
                `;
			container.appendChild(formCard);
		}
	}

	collectPrinterData() {
		const printers = [];

		const forms = this.container.querySelectorAll<HTMLElement>(`.printer-form-card`);

		for (let i = 1; i <= this.printerCount; i++) {
			const form = forms[i];

			const name = form.querySelector<HTMLInputElement>(`#name-${i}`)?.value || `Printer ${i}`;
			const ip = form.querySelector<HTMLInputElement>(`#ip-${i}`)?.value.trim();
			const code = form.querySelector<HTMLInputElement>(`#code-${i}`)?.value.trim();
			const serial = form.querySelector<HTMLInputElement>(`#serial-${i}`)?.value.trim();

			if (!ip || !code) {
				alert(`Please fill in IP and Access Code for Printer ${i}`);
				return null;
			}

			printers.push({name, ip, access_code: code, serial});
		}
		return printers;
	}

	async saveConfiguration() {
		const printers = this.collectPrinterData();
		if (!printers) return false;

		try {
			const response = await fetch('/api/config/printers/bulk', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({printers})
			});

			if (!response.ok) throw new Error('Failed to save configuration');

			// Reconnect MQTT after saving configuration
			try {
				await fetch('/api/status/reconnect', {method: 'POST'});
			} catch (mqttError) {
				console.error('Error reconnecting MQTT:', mqttError);
				// Don't fail setup if MQTT reconnect fails
			}

			return true;
		} catch (error) {
			console.error('Error saving configuration:', error);
			alert('Failed to save configuration. Please try again.');
			return false;
		}
	}

	async importSetupConfig(event: InputEvent) {
		const target = event.target as HTMLInputElement;
		const files: FileList | null = target.files || null;

		if (!target || !files || !files.length) return;

		const file = files[0];

		const statusDiv = document.getElementById('import-status');

		if (!statusDiv) return;

		statusDiv.innerHTML = '<span style="color: #2196f3;">📤 Importing configuration...</span>';

		try {
			const formData = new FormData();
			formData.append('file', file);

			const response = await fetch('/api/config/import', {
				method: 'POST',
				body: formData
			});

			const result = await response.json();

			if (!response.ok) {
				throw new Error(result.error || 'Failed to import configuration');
			}

			statusDiv.innerHTML = `<span style="color: #4caf50;">✓ Successfully imported ${result.printers.length} printers!</span>`;

			// Reconnect MQTT
			try {
				await fetch('/api/status/reconnect', {method: 'POST'});
			} catch (mqttError) {
				console.error('Error reconnecting MQTT:', mqttError);
			}

			// Redirect to dashboard after 2 seconds
			setTimeout(() => {
				window.location.href = '/';
			}, 2000);

		} catch (error: Error | unknown) {
			console.error('Error importing configuration:', error);
			// const message = error?.message || 'Failed to import configuration'; // FIXME
			const message = 'Failed to import configuration';
			statusDiv.innerHTML = `<span style="color: #f44336;">✗ Error: ${message}</span>`;
		} finally {
			// Clear file input
			target.value = '';
		}
	}
}
