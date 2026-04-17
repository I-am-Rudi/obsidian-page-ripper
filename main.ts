import { Editor, MarkdownView, Plugin } from 'obsidian';
import { CameraModal } from './src/CameraModal';
import { OcrEngine } from './src/OcrEngine';
import { BookLensSettings, BookLensSettingsTab, DEFAULT_SETTINGS } from './src/SettingsTab';

export default class BookLensPlugin extends Plugin {
  settings!: BookLensSettings;

  async onload() {
    await this.loadSettings();

    this.addRibbonIcon('camera', 'Capture book quote', () => {
      this.openCameraModal();
    });

    this.addCommand({
      id: 'capture-book-quote',
      name: 'Capture quote from camera',
      editorCallback: (editor: Editor) => {
        this.openCameraModal(editor);
      },
    });

    this.addSettingTab(new BookLensSettingsTab(this.app, this));
  }

  onunload() {
    void OcrEngine.terminate();
  }

  openCameraModal(editor?: Editor) {
    const activeEditor = editor ?? this.app.workspace.getActiveViewOfType(MarkdownView)?.editor;
    if (!activeEditor) {
      return;
    }
    new CameraModal(this.app, activeEditor, this.settings).open();
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
