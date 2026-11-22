import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LanguageService, IndianLanguage } from '../../core/language.service';

@Component({
  selector: 'app-language-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './language-modal.component.html',
  styleUrl: './language-modal.component.scss'
})
export class LanguageModalComponent {
  private langService = inject(LanguageService);

  @Output() close = new EventEmitter<void>();

  searchQuery = '';

  get currentLang(): IndianLanguage {
    return this.langService.currentLang();
  }

  get filteredLanguages(): IndianLanguage[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.langService.languages;
    return this.langService.languages.filter(l =>
      l.name.toLowerCase().includes(q) ||
      l.nativeName.toLowerCase().includes(q) ||
      l.script.toLowerCase().includes(q)
    );
  }

  selectLanguage(lang: IndianLanguage): void {
    this.langService.setLanguage(lang.code);
    this.close.emit();
  }

  onClose(): void {
    this.close.emit();
  }
}
