import { Component, inject, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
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
export class LoginPage implements AfterViewInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  // ── Auth logic (unchanged) ──────────────────────────────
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

  // ── Background video logic ──────────────────────────────
  @ViewChild('clip') private clipRef!: ElementRef<HTMLVideoElement>;

  /** Paths to the background clips (assets/clips/). Edit to add/remove clips. */
  private readonly clips: string[] = [
    'assets/clips/clip1.mp4',
    'assets/clips/clip2.mp4',
    'assets/clips/clip3.mp4',
    'assets/clips/clip4.mp4',
  ];

  /** Currently playing clip src. */
  current = this.clips[Math.floor(Math.random() * this.clips.length)];

  /** True once the video first loaded — triggers the CSS fade-in. */
  clipReady = false;

  /** Index of the last clip played, to avoid consecutive repetition. */
  private lastIndex = this.clips.indexOf(this.current);

  /** Picks the next clip (never the same as the previous one). */
  next(): void {
    this.clipReady = false;
    let idx: number;
    do {
      idx = Math.floor(Math.random() * this.clips.length);
    } while (idx === this.lastIndex && this.clips.length > 1);
    this.lastIndex = idx;
    this.current = this.clips[idx];
  }

  /**
   * AfterViewInit: enforce muted + autoplay to bypass browser autoplay policies.
   * (The muted attribute alone is sometimes ignored when set via Angular binding.)
   */
  ngAfterViewInit(): void {
    const vid = this.clipRef?.nativeElement;
    if (!vid) return;
    vid.muted = true;
    vid.play().catch(() => {
      // Autoplay blocked (rare on mobile with muted): clip stays invisible,
      // the poster-wall fallback remains visible.
    });
  }
}
