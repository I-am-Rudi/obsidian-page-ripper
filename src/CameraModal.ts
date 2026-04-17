import { App, Editor, Modal, Notice } from 'obsidian';
import { OcrEngine } from './OcrEngine';
import { BookLensSettings } from './SettingsTab';
import { cleanOcrText } from './TextCleaner';

function preprocessCanvas(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return canvas;
  }

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = imageData;

  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const binary = gray > 128 ? 255 : 0;
    data[i] = binary;
    data[i + 1] = binary;
    data[i + 2] = binary;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export class CameraModal extends Modal {
  private readonly editor: Editor;
  private readonly settings: BookLensSettings;
  private videoEl!: HTMLVideoElement;
  private stream: MediaStream | null = null;

  constructor(app: App, editor: Editor, settings: BookLensSettings) {
    super(app);
    this.editor = editor;
    this.settings = settings;
  }

  async onOpen() {
    const { contentEl } = this;
    contentEl.addClass('book-lens-modal');

    contentEl.createEl('h2', { text: 'Capture Book Quote' });

    this.videoEl = contentEl.createEl('video', {
      attr: { autoplay: 'true', playsinline: 'true', muted: 'true' },
    });

    const btnRow = contentEl.createDiv({ cls: 'book-lens-btn-row' });
    const captureBtn = btnRow.createEl('button', { text: 'Capture', cls: 'mod-cta' });
    const cancelBtn = btnRow.createEl('button', { text: 'Cancel' });

    captureBtn.addEventListener('click', () => {
      void this.capture();
    });
    cancelBtn.addEventListener('click', () => this.close());

    await this.startCamera();
  }

  async startCamera() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 } },
      });
      this.videoEl.srcObject = this.stream;
    } catch (error) {
      new Notice('Camera access denied. Check Obsidian permissions.');
      this.close();
    }
  }

  async capture() {
    const canvas = document.createElement('canvas');
    canvas.width = this.videoEl.videoWidth;
    canvas.height = this.videoEl.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      new Notice('Unable to capture image.');
      return;
    }
    ctx.drawImage(this.videoEl, 0, 0);

    preprocessCanvas(canvas);
    const imageData = canvas.toDataURL('image/png');
    this.close();

    new Notice('Processing image…');

    try {
      const raw = await OcrEngine.recognize(imageData, this.settings.language);
      const cleaned = cleanOcrText(raw);
      this.insertQuote(cleaned);
    } catch (error) {
      new Notice('OCR failed. Try again with better lighting.');
    }
  }

  insertQuote(text: string) {
    const cursor = this.editor.getCursor();
    const lines = text.split('\n').filter((line) => line.length > 0);

    let output: string;
    switch (this.settings.insertFormat) {
      case 'plain':
        output = `${lines.join('\n')}\n`;
        break;
      case 'callout':
        output = `> [!quote]\n> ${lines.join('\n> ')}\n`;
        break;
      case 'blockquote':
      default:
        output = `> ${lines.join('\n> ')}\n`;
        break;
    }

    if (this.settings.addTimestamp) {
      output += `\nCaptured: ${new Date().toLocaleString()}\n`;
    }

    this.editor.replaceRange(output, cursor);
    new Notice('Quote captured!');
  }

  onClose() {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.contentEl.empty();
  }
}
