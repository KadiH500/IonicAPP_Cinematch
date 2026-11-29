import { Component, EventEmitter, Output, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-splash',
  standalone: true,
  template: `
    <div class="splash-overlay" (animationend)="onOverlayEnd($event)">
      <div class="glow" aria-hidden="true"></div>

      <div class="mono-box">
        <svg class="mono-svg" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id="splash-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ff3b5c"/>
              <stop offset="100%" stop-color="#ff7a3b"/>
            </linearGradient>
          </defs>

          <!-- Trait principal dégradé rouge->orange -->
          <path
            class="stroke-main"
            d="M76 24 A38 38 0 1 0 76 76"
            fill="none"
            stroke="url(#splash-g)"
            stroke-width="15"
            stroke-linecap="round"
            pathLength="100"
          />

          <!-- Trait blanc translucide plus fin légèrement décalé -->
          <path
            class="stroke-white"
            d="M76 24 A38 38 0 1 0 76 76"
            fill="none"
            stroke="rgba(255,255,255,0.75)"
            stroke-width="3"
            stroke-linecap="round"
            pathLength="100"
          />
        </svg>
      </div>

      <div class="wordmark">CINÉMATCH</div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .splash-overlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: #05050a;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      pointer-events: none;
      animation: overlay-fade 0.5s 2.8s ease-out forwards;
    }

    .glow {
      position: absolute;
      width: 320px;
      height: 320px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 59, 92, 0.45) 0%, rgba(255, 122, 59, 0.15) 45%, transparent 70%);
      filter: blur(28px);
      pointer-events: none;
      animation: glow-pulse 1.8s 0.3s ease-in-out infinite alternate;
    }

    .mono-box {
      position: relative;
      width: 140px;
      height: 140px;
      display: flex;
      align-items: center;
      justify-content: center;
      transform-origin: center center;
      animation: mono-zoom 0.75s 2.15s cubic-bezier(0.7, 0, 0.9, 1) forwards;
    }

    .mono-svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 0 20px rgba(255, 59, 92, 0.5));
    }

    .stroke-main {
      stroke-dasharray: 100;
      stroke-dashoffset: 100;
      animation: draw-main 1.2s 0.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
    }

    .stroke-white {
      stroke-dasharray: 100;
      stroke-dashoffset: 100;
      opacity: 0.9;
      animation: draw-white 1.05s 0.38s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
    }

    .wordmark {
      margin-top: 24px;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.42em;
      color: #f0f0f0;
      text-transform: uppercase;
      opacity: 0;
      animation: wordmark-reveal 1.4s 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes draw-main {
      0% {
        stroke-dashoffset: 100;
        opacity: 0;
      }
      10% {
        opacity: 1;
      }
      100% {
        stroke-dashoffset: 0;
        opacity: 1;
      }
    }

    @keyframes draw-white {
      0% {
        stroke-dashoffset: 100;
        opacity: 0;
      }
      15% {
        opacity: 0.85;
      }
      100% {
        stroke-dashoffset: 0;
        opacity: 0.85;
      }
    }

    @keyframes glow-pulse {
      0% {
        transform: scale(0.85);
        opacity: 0.4;
      }
      100% {
        transform: scale(1.2);
        opacity: 0.8;
      }
    }

    @keyframes wordmark-reveal {
      0% {
        opacity: 0;
        transform: translateY(10px);
      }
      25% {
        opacity: 1;
        transform: translateY(0);
      }
      75% {
        opacity: 1;
        transform: translateY(0);
      }
      100% {
        opacity: 0;
        transform: translateY(-4px);
      }
    }

    @keyframes mono-zoom {
      0% {
        transform: scale(1);
        opacity: 1;
      }
      50% {
        opacity: 1;
      }
      100% {
        transform: scale(28);
        opacity: 0;
      }
    }

    @keyframes overlay-fade {
      0% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        visibility: hidden;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .splash-overlay {
        animation: none !important;
        opacity: 0 !important;
        visibility: hidden !important;
      }
      .mono-box,
      .stroke-main,
      .stroke-white,
      .glow,
      .wordmark {
        animation: none !important;
      }
    }
  `],
})
export class SplashComponent implements OnInit, OnDestroy {
  @Output() done = new EventEmitter<void>();

  private safetyTimer: any;

  ngOnInit() {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      this.done.emit();
      return;
    }

    // Filet de sécurité 4.5s
    this.safetyTimer = setTimeout(() => {
      this.done.emit();
    }, 4500);
  }

  ngOnDestroy() {
    if (this.safetyTimer) {
      clearTimeout(this.safetyTimer);
    }
  }

  onOverlayEnd(event: AnimationEvent) {
    if (event.animationName === 'overlay-fade') {
      this.done.emit();
    }
  }
}
