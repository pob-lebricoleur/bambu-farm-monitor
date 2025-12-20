import Page from "./Page";
import template from '../../templates/setup.hbs';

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

	protected render() {
		this.container.innerHTML = template({});
	}

	protected initialize() {
		this.currentStep = 1;
		this.maxSteps = this.container.querySelectorAll<HTMLElement>('.wizard-step').length;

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
