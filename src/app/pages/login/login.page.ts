import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgFor } from '@angular/common';
import {
  IonContent, IonButton, IonSpinner,
} from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [FormsModule, RouterLink, NgFor, IonContent, IonButton, IonSpinner],
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  error = '';
  loading = false;

  /** Simple array for the poster-wall *ngFor (10 slots, cycled in CSS) */
  readonly posters = Array.from({ length: 10 });

  async submit() {
    this.error = '';
    this.loading = true;
    try {
      await this.auth.login(this.email, this.password);
      await this.router.navigateByUrl('/tabs/tab1');
    } catch (e: any) {
      this.error = e?.message ?? 'Connexion impossible';
    } finally {
      this.loading = false;
    }
  }
}
