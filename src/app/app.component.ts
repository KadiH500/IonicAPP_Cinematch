import { Component, OnInit, signal } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { SplashComponent } from './shared/splash/splash.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, SplashComponent],
})
export class AppComponent implements OnInit {
  showSplash = signal(false);

  ngOnInit() {
    try {
      this.showSplash.set(!sessionStorage.getItem('splash'));
    } catch {
      this.showSplash.set(false);
    }
  }

  closeSplash() {
    this.showSplash.set(false);
    try {
      sessionStorage.setItem('splash', '1');
    } catch {
      // Ignorer si sessionStorage indisponible
    }
  }
}
