import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonTabs, IonTabBar, IonTabButton } from '@ionic/angular';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton],
})
export class TabsPage implements OnInit {
  notif = inject(NotificationService);
  private router = inject(Router);

  ngOnInit() {
    this.notif.start();
  }

  openBanner() {
    const b = this.notif.banner();
    if (!b) return;
    this.notif.closeBanner();
    this.router.navigate(['/chat', b.uid]);
  }
}