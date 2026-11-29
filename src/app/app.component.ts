import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { SplashComponent } from './shared/splash/splash.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, SplashComponent],
})
export class AppComponent implements OnInit {
  showSplash = false;

  ngOnInit() {
    try {
      this.showSplash = !sessionStorage.getItem('splash');
    } catch {
      this.showSplash = false;
    }
  }

  closeSplash() {
    this.showSplash = false;
    try {
      sessionStorage.setItem('splash', '1');
    } catch {
      // Ignorer si sessionStorage indisponible
    }
  }
}
