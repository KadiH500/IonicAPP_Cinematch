import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonButton, IonSpinner } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';
import { CameraService } from '../../core/services/camera.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [FormsModule, RouterLink, IonContent, IonButton, IonSpinner],
})
export class RegisterPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  private camera = inject(CameraService);

  prenom = '';
  nom = '';
  age: number | null = null;
  email = '';
  password = '';
  photo = '';
  error = '';
  loading = false;

  readonly cols = [0, 1, 2, 3, 4];
  readonly speeds = [90, 65, 50, 70, 100];
  readonly ratings = ['4.8', '4.5', '4.9', '4.2', '4.7', '4.6'];
  private readonly base = [345, 20, 45, 265, 200, 160, 320, 30];
  readonly posters = [...this.base, ...this.base];

  get valid(): boolean {
    return (
      !!this.prenom.trim() &&
      !!this.nom.trim() &&
      this.age !== null && this.age >= 13 && this.age <= 120 &&
      /^\S+@\S+\.\S+$/.test(this.email) &&
      this.password.length >= 6
    );
  }

  async takePhoto() {
    try {
      this.photo = await this.camera.takePhoto();
    } catch (e: any) {
      console.error('Caméra :', e);
      const msg = e?.message ?? String(e);
      if (!msg.includes('User cancelled photos app')) {
        this.error = `Erreur caméra : ${msg}`;
      }
    }
  }

  async submit() {
    if (!this.valid) return;
    this.error = '';
    this.loading = true;
    try {
      await this.auth.register({
        prenom: this.prenom.trim(),
        nom: this.nom.trim(),
        age: this.age as number,
        email: this.email.trim(),
        password: this.password,
        photo: this.photo,
      });
      await this.router.navigateByUrl('/tabs/tab1');
    } catch (e) {
      this.error = this.message(e);
    } finally {
      this.loading = false;
    }
  }

  private message(e: unknown): string {
    const code = (e as { code?: string })?.code ?? '';
    if (code === 'auth/email-already-in-use') return 'Cet e-mail est déjà utilisé.';
    if (code === 'auth/invalid-email') return 'Adresse e-mail invalide.';
    if (code === 'auth/weak-password') return 'Mot de passe trop faible (6 caractères minimum).';
    return e instanceof Error ? e.message : 'Inscription impossible';
  }

  onMove(e: MouseEvent) {
    const x = (e.clientX / window.innerWidth - 0.5) * 24;
    const y = (e.clientY / window.innerHeight - 0.5) * 24;
    document.documentElement.style.setProperty('--px', x + 'px');
    document.documentElement.style.setProperty('--py', y + 'px');
  }
}