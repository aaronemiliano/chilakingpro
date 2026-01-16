class QRGenerator {
    constructor() {
        this.qrCode = null;
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.textInput = document.getElementById('qr-text');
        this.sizeSelect = document.getElementById('qr-size');
        this.colorInput = document.getElementById('qr-color');
        this.bgInput = document.getElementById('qr-bg');
        this.generateBtn = document.getElementById('generate-btn');
        this.downloadBtn = document.getElementById('download-btn');
        this.clearBtn = document.getElementById('clear-btn');
        this.resultDiv = document.getElementById('qr-result');
    }

    bindEvents() {
        this.generateBtn.addEventListener('click', () => this.generateQR());
        this.downloadBtn.addEventListener('click', () => this.downloadQR());
        this.clearBtn.addEventListener('click', () => this.clearAll());
        
        // Generar QR automáticamente al escribir (con debounce)
        let timeout;
        this.textInput.addEventListener('input', () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (this.textInput.value.trim()) {
                    this.generateQR();
                }
            }, 500);
        });

        // Generar QR al cambiar opciones
        this.sizeSelect.addEventListener('change', () => {
            if (this.textInput.value.trim()) this.generateQR();
        });
        this.colorInput.addEventListener('change', () => {
            if (this.textInput.value.trim()) this.generateQR();
        });
        this.bgInput.addEventListener('change', () => {
            if (this.textInput.value.trim()) this.generateQR();
        });
    }

    generateQR() {
        const text = this.textInput.value.trim();
        
        if (!text) {
            this.showError('Por favor, ingresa algún texto o URL');
            return;
        }

        // Limpiar QR anterior
        this.clearQR();

        // Mostrar indicador de carga
        this.showLoading();

        // Generar nuevo QR con un pequeño retraso para mostrar la animación
        setTimeout(() => {
            try {
                this.qrCode = new QRCode(this.resultDiv, {
                    text: text,
                    width: parseInt(this.sizeSelect.value),
                    height: parseInt(this.sizeSelect.value),
                    colorDark: this.colorInput.value,
                    colorLight: this.bgInput.value,
                    correctLevel: QRCode.CorrectLevel.H
                });

                this.downloadBtn.disabled = false;
                this.hideLoading();
            } catch (error) {
                this.showError('Error al generar el código QR');
                console.error('Error:', error);
            }
        }, 300);
    }

    downloadQR() {
        if (!this.qrCode) return;

        try {
            const canvas = this.resultDiv.querySelector('canvas');
            if (canvas) {
                const link = document.createElement('a');
                link.download = `codigo-qr-${Date.now()}.png`;
                link.href = canvas.toDataURL();
                link.click();
            }
        } catch (error) {
            this.showError('Error al descargar el código QR');
            console.error('Error:', error);
        }
    }

    clearAll() {
        this.textInput.value = '';
        this.clearQR();
        this.downloadBtn.disabled = true;
        this.showPlaceholder();
    }

    clearQR() {
        if (this.qrCode) {
            this.resultDiv.innerHTML = '';
            this.qrCode = null;
        }
    }

    showLoading() {
        this.resultDiv.innerHTML = `
            <div class="loading">
                <div class="qr-placeholder"></div>
                <p>Generando código QR...</p>
            </div>
        `;
    }

    hideLoading() {
        // La función clearQR ya se encarga de limpiar el contenido
    }

    showPlaceholder() {
        this.resultDiv.innerHTML = `
            <div class="placeholder">
                <div class="qr-placeholder"></div>
                <p>Tu código QR aparecerá aquí</p>
            </div>
        `;
    }

    showError(message) {
        this.resultDiv.innerHTML = `
            <div class="error-message">
                <div class="qr-placeholder" style="border-color: #f44336;">
                    <span style="color: #f44336; font-size: 60px;">⚠️</span>
                </div>
                <p style="color: #f44336; font-weight: bold;">${message}</p>
            </div>
        `;
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new QRGenerator();
});

// Función adicional para manejar ejemplos rápidos
function loadExample(type) {
    const examples = {
        url: 'https://github.com',
        wifi: 'WIFI:T:WPA;S:MiRed;P:MiContraseña;;',
        email: 'mailto:ejemplo@correo.com',
        phone: 'tel:+1234567890',
        text: '¡Hola! Este es un código QR generado con JavaScript'
    };

    const textInput = document.getElementById('qr-text');
    textInput.value = examples[type] || examples.text;
    
    // Generar QR automáticamente
    const event = new Event('input', { bubbles: true });
    textInput.dispatchEvent(event);
}