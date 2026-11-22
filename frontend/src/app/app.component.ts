import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from "./shared/header/header.component";
import { FooterComponent } from "./shared/footer/footer.component";
import { RouterOutlet, Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { SeoService } from './core/seo.service';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  actionLink?: string;
  actionText?: string;
  showHelplineLines?: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, HeaderComponent, FooterComponent, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  private seoService = inject(SeoService);
  private router = inject(Router);

  showFooter = true;
  isChatOpen = false;
  isHelplineMenuOpen = false;
  userInput = '';

  // All 3 Official Support Lines
  readonly supportLines = [
    { label: 'किसान सहायता (Line 1)', phone: '+91 8840140844', raw: '918840140844', tel: '+918840140844', role: 'Crop & Dairy Advisory' },
    { label: 'मंडी व्यापार सहायता (Line 2)', phone: '+91 7219159731', raw: '917219159731', tel: '+917219159731', role: 'Mandi Rates & Weighment' },
    { label: 'कस्टमर केयर / हेड ऑफिस (Line 3)', phone: '+91 8126137013', raw: '918126137013', tel: '+918126137013', role: 'General & Escrow Support' }
  ];

  messages: ChatMessage[] = [
    {
      id: '1',
      sender: 'bot',
      text: 'नमस्ते किसान भाई! 🙏 KrisiMarg 24×7 सहायता केंद्र में आपका स्वागत है। आप हमारे किसी भी हेल्पलाइन नंबर पर कॉल या WhatsApp कर सकते हैं।',
      time: 'Just now',
      showHelplineLines: true
    }
  ];

  quickTopics = [
    { label: '📞 हेल्पलाइन नंबर (3 Lines)', query: 'helpline' },
    { label: '📊 आज का मंडी भाव', query: 'mandi_rates' },
    { label: '🌾 फसल कैसे बेचें?', query: 'sell_crop' },
    { label: '🗺️ निकटतम केंद्र दिशानिर्देश', query: 'directions' },
    { label: '💳 पेमेंट व DBT सहायता', query: 'payment' },
    { label: '📱 किसान ऐप डाउनलोड', query: 'app' }
  ];

  ngOnInit(): void {
    this.seoService.initRouteListener();
    this.checkFooterVisibility(this.router.url);

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.checkFooterVisibility(event.urlAfterRedirects || event.url);
    });
  }

  private checkFooterVisibility(url: string): void {
    if (url && (url.startsWith('/farmer') || url.startsWith('/buyer'))) {
      this.showFooter = false;
    } else {
      this.showFooter = true;
    }
  }

  toggleChat(): void {
    this.isChatOpen = !this.isChatOpen;
    if (this.isChatOpen) {
      this.isHelplineMenuOpen = false;
    }
  }

  closeChat(): void {
    this.isChatOpen = false;
  }

  toggleHelplineMenu(): void {
    this.isHelplineMenuOpen = !this.isHelplineMenuOpen;
  }

  closeHelplineMenu(): void {
    this.isHelplineMenuOpen = false;
  }

  handleQuickTopic(topic: { label: string; query: string }): void {
    this.sendUserMessage(topic.label, topic.query);
  }

  sendCustomMessage(): void {
    const text = this.userInput.trim();
    if (!text) return;
    this.userInput = '';
    this.sendUserMessage(text);
  }

  private sendUserMessage(text: string, queryType?: string): void {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.messages.push({
      id: Date.now().toString(),
      sender: 'user',
      text,
      time
    });

    setTimeout(() => {
      this.generateBotReply(queryType || text);
    }, 450);
  }

  private generateBotReply(query: string): void {
    const q = query.toLowerCase();
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let botResponse: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'bot',
      text: 'आपकी सहायता के लिए हमारी 3 आधिकारिक हेल्पलाइन लाइनें सक्रिय हैं। आप किसी भी नंबर पर तुरंत कॉल या WhatsApp कर सकते हैं:',
      time,
      showHelplineLines: true
    };

    if (q.includes('helpline') || q.includes('कॉल') || q.includes('call') || q.includes('number') || q.includes('नंबर') || q.includes('support')) {
      botResponse = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'हमारी 3 समर्पित सहायता लाइनें 24×7 उपलब्ध हैं। नीचे दिए गए बटनों से तुरंत कॉल या WhatsApp करें:',
        time,
        showHelplineLines: true
      };
    } else if (q.includes('mandi') || q.includes('भाव') || q.includes('rate')) {
      botResponse = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'आप KrisiMarg पर देश भर की 1000+ मंडियों के लाइव भाव (गेहूँ, धान, सरसों, मक्का आदि) वास्तविक समय में देख सकते हैं।',
        time,
        actionLink: '/mandi-rates',
        actionText: 'लाइव मंडी भाव देखें →'
      };
    } else if (q.includes('sell') || q.includes('बेच') || q.includes('फसल')) {
      botResponse = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'फसल बेचने के लिए केवल 1 मिनट में किसान रजिस्ट्रेशन करें। इसके बाद आपको सत्यापित खरीदार और सीधा DBT भुगतान मिलेगा।',
        time,
        actionLink: '/login?mode=register&role=farmer',
        actionText: 'किसान रजिस्ट्रेशन करें →'
      };
    } else if (q.includes('direction') || q.includes('दिशा') || q.includes('केंद्र') || q.includes('center') || q.includes('map')) {
      botResponse = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'हमारे अधिकृत केंद्र उत्तर प्रदेश, दिल्ली, पंजाब एवं हरियाणा में स्थित हैं। निकटतम केंद्र पर सीधे धर्मकांटा तौल और सरकारी भाव मिलता है।',
        time,
        actionLink: '/our-centers',
        actionText: 'सभी केंद्रों के पते व दिशानिर्देश देखें →'
      };
    } else if (q.includes('pay') || q.includes('भुगतान') || q.includes('dbt')) {
      botResponse = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'KrisiMarg पर सभी भुगतान 100% सुरक्षित हैं (UPI, NetBanking, Cards, KCC)। फसल विक्रय का पैसा 24 घंटे में सीधे किसान के बैंक खाते (DBT) में अंतरित होता है। हेल्पलाइन पर तुरंत संपर्क करें:',
        time,
        showHelplineLines: true
      };
    } else if (q.includes('app') || q.includes('ऐप') || q.includes('download')) {
      botResponse = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'KrisiMarg किसान मोबाइल ऐप Google Play Store पर उपलब्ध है। अभी डाउनलोड करें और सभी सुविधाएं मुफ़्त पाएं।',
        time,
        actionLink: 'https://play.google.com/store/apps/details?id=com.krisimarg.app',
        actionText: 'Google Play Store से डाउनलोड करें →'
      };
    }

    this.messages.push(botResponse);
  }
}
