import { Injectable, signal } from '@angular/core';
import Swal from 'sweetalert2';

export interface IndianLanguage {
  code: string;
  name: string;
  nativeName: string;
  script: string;
  greeting: string;
  flagIcon: string;
}

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private readonly STORAGE_KEY = 'krisimarg_lang';

  // Major Indian Languages supported (English default as requested)
  readonly languages: IndianLanguage[] = [
    { code: 'en', name: 'English', nativeName: 'English', script: 'Namaste', greeting: 'Welcome to KrisiMarg', flagIcon: '🌐' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'नमस्ते', greeting: 'राम-राम / नमस्ते किसान भाई', flagIcon: '🇮🇳' },
    { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', script: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', greeting: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਕਿਸਾਨ ਵੀਰੋ', flagIcon: '🌾' },
    { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', script: 'નમસ્તે', greeting: 'જય શ્રી કૃષ્ણ ખેડૂત મિત્રો', flagIcon: '🌿' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी', script: 'नमस्कार', greeting: 'नमस्कार शेतकरी बांधवांनो', flagIcon: '🌱' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', script: 'নমস্কার', greeting: 'নমস্কার কৃষক বন্ধুরা', flagIcon: '🌾' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'నమస్కారం', greeting: 'నమస్కారం రైతు సోదరులారా', flagIcon: '🌾' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'வணக்கம்', greeting: 'வணக்கம் விவசாய பெருமக்களே', flagIcon: '🌱' },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', script: 'ನಮಸ್ಕಾರ', greeting: 'ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ', flagIcon: '🌿' },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', script: 'നമസ്കാരം', greeting: 'നമസ്കാരം കർഷക സുഹൃത്തുക്കളെ', flagIcon: '🌴' },
    { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', script: 'ନମସ୍କାର', greeting: 'ନମସ୍କାର କୃଷକ ଭାଇମାନେ', flagIcon: '🌾' },
    { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', script: 'নমস্কাৰ', greeting: 'নমস্কাৰ কৃষক ভাইসকল', flagIcon: '🌱' },
    { code: 'ur', name: 'Urdu', nativeName: 'اردو', script: 'آداب', greeting: 'خوش آمدید کسان بھائیو', flagIcon: '🌾' }
  ];

  // Active language signal
  currentLang = signal<IndianLanguage>(this.getInitialLanguage());

  private getInitialLanguage(): IndianLanguage {
    const savedCode = localStorage.getItem(this.STORAGE_KEY) || 'en';
    const found = this.languages.find(l => l.code === savedCode);
    return found || this.languages[0];
  }

  setLanguage(langCode: string, notify: boolean = true): void {
    const selected = this.languages.find(l => l.code === langCode);
    if (!selected) return;

    this.currentLang.set(selected);
    localStorage.setItem(this.STORAGE_KEY, selected.code);
    document.documentElement.lang = selected.code;

    if (notify) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `भाषा: ${selected.nativeName} (${selected.name})`,
        text: selected.greeting,
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true
      });
    }
  }

  getAllLanguages(): IndianLanguage[] {
    return this.languages;
  }
}
