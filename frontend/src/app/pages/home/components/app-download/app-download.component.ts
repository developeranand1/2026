import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-download',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app-download.component.html',
  styleUrl: './app-download.component.scss'
})
export class AppDownloadComponent {
  playStoreUrl = 'https://play.google.com/store/apps/details?id=com.krisimarg.app';
  apkDownloadUrl = '/downloads/krisimarg-latest.apk';

  features = [
    { icon: 'bi-graph-up-arrow', title: 'दैनिक लाइव APMC मंडी भाव', desc: 'देश भर की 1000+ मंडियों के भाव 24×7 तुरंत देखें' },
    { icon: 'bi-truck', title: 'बिना बिचौलिए सीधी खेत खरीद', desc: 'पक्की पर्ची, 100% पारदर्शी तौल और सीधा बैंक DBT' },
    { icon: 'bi-cloud-sun-fill', title: 'सटीक कृषि मौसम पूर्वानुमान', desc: 'बारिश, आंधी और ओलावृष्टि की समय पूर्व चेतावनी' },
    { icon: 'bi-person-video3', title: 'कृषि वैज्ञानिकों से निःशुल्क सलाह', desc: 'फसल रोग व कीट प्रबंधन का तुरंत समाधान' }
  ];
}
