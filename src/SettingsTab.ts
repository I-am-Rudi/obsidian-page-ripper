import { App, PluginSettingTab, Setting } from 'obsidian';
import BookLensPlugin from '../main';

export interface BookLensSettings {
  insertFormat: 'blockquote' | 'plain' | 'callout';
  addTimestamp: boolean;
  language: string;
}

export const DEFAULT_SETTINGS: BookLensSettings = {
  insertFormat: 'blockquote',
  addTimestamp: false,
  language: 'eng',
};

export class BookLensSettingsTab extends PluginSettingTab {
  plugin: BookLensPlugin;

  constructor(app: App, plugin: BookLensPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: 'Book Lens Settings' });

    new Setting(containerEl)
      .setName('Insert format')
      .setDesc('How the captured text is inserted into your note')
      .addDropdown((dropdown) =>
        dropdown
          .addOption('blockquote', 'Blockquote (> text)')
          .addOption('plain', 'Plain text')
          .addOption('callout', 'Callout (>[!quote])')
          .setValue(this.plugin.settings.insertFormat)
          .onChange(async (value) => {
            this.plugin.settings.insertFormat = value as BookLensSettings['insertFormat'];
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName('Add timestamp')
      .setDesc('Append the current date/time after the captured quote')
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.addTimestamp).onChange(async (value) => {
          this.plugin.settings.addTimestamp = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName('OCR language')
      .setDesc('Tesseract language code (e.g., eng, deu, fra).')
      .addText((text) =>
        text.setPlaceholder('eng').setValue(this.plugin.settings.language).onChange(async (value) => {
          this.plugin.settings.language = value.trim() || 'eng';
          await this.plugin.saveSettings();
        }),
      );
  }
}
