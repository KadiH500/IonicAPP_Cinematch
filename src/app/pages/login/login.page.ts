import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonButton, IonSpinner } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [FormsModule, RouterLink, IonContent, IonButton, IonSpinner],
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  // ── Authentification ────────────────────────────────────
  email = '';
  password = '';
  error = '';
  loading = false;

  async submit() {
    this.error = '';
    this.loading = true;
    try {
      await this.auth.login(this.email, this.password);
      await this.router.navigateByUrl('/tabs/tab1');
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'Connexion impossible';
    } finally {
      this.loading = false;
    }
  }

  // ── Mur d'affiches animé ────────────────────────────────
  readonly cols = [0, 1, 2, 3, 4];
  readonly speeds = [90, 65, 50, 70, 100];
  readonly ratings = ['4.8', '4.5', '4.9', '4.2', '4.7', '4.6'];
  private readonly base = [345, 20, 45, 265, 200, 160, 320, 30];
  readonly posters = [...this.base, ...this.base];

  // ── Parallaxe qui suit la souris ────────────────────────
  onMove(e: MouseEvent) {
    const x = (e.clientX / window.innerWidth - 0.5) * 24;
    const y = (e.clientY / window.innerHeight - 0.5) * 24;
    document.documentElement.style.setProperty('--px', x + 'px');
    document.documentElement.style.setProperty('--py', y + 'px');
  }
}