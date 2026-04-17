import Tesseract, { Worker } from 'tesseract.js';

export class OcrEngine {
  private static worker: Worker | null = null;
  private static language = '';

  static async getWorker(language: string): Promise<Worker> {
    if (!this.worker || this.language !== language) {
      if (this.worker) {
        await this.worker.terminate();
      }
      this.worker = await Tesseract.createWorker(language, 1, {
        logger: () => undefined,
      });
      this.language = language;
    }
    return this.worker;
  }

  static async recognize(imageData: string, language = 'eng'): Promise<string> {
    const worker = await this.getWorker(language);
    const result = await worker.recognize(imageData, {
      rotateAuto: true,
    });
    return result.data.text;
  }

  static async terminate() {
    await this.worker?.terminate();
    this.worker = null;
    this.language = '';
  }
}
