import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton } from '@ionic/angular';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton],
})
export class TabsPage {}
