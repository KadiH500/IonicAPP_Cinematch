import { Component, ElementRef, OnDestroy, afterNextRender, signal, viewChild } from '@angular/core';

@Component({
    selector: 'app-carousel',
    template: `
    <div class="wrap">
      <button type="button" class="nav left" [class.hide]="!canLeft()" (click)="go(-1)"
              aria-label="Précédent">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
             stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <div class="track" #track (scroll)="update()">
        <ng-content />
      </div>

      <button type="button" class="nav right" [class.hide]="!canRight()" (click)="go(1)"
              aria-label="Suivant">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
             stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </div>
  `,
    styles: [`
    :host { display: block; }
    .wrap { position: relative; }
    .track {
      display: flex; gap: 12px; padding: 0 18px 4px;
      overflow-x: auto; scroll-snap-type: x proximity; scroll-behavior: smooth;
      scrollbar-width: none;
    }
    .track::-webkit-scrollbar { display: none; }
    .track > * { scroll-snap-align: start; }

    .nav {
      position: absolute; top: 38%; transform: translateY(-50%); z-index: 3;
      width: 44px; height: 44px; border-radius: 50%; cursor: pointer;
      border: 1px solid rgba(255,255,255,.2); color: #fff;
      background: rgba(11,11,20,.75);
      display: flex; align-items: center; justify-content: center;
      backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 8px 24px rgba(0,0,0,.5);
      transition: opacity .2s, transform .15s, background .2s;
    }
    .nav:hover { background: linear-gradient(135deg, #ff3b5c, #ff7a3b); }
    .nav:active { transform: translateY(-50%) scale(.92); }
    .left { left: 8px; }
    .right { right: 8px; }
    .hide { opacity: 0; pointer-events: none; }

    /* écrans tactiles : on glisse au doigt, pas de flèches */
    @media (hover: none) { .nav { display: none; } }
  `],
})
export class CarouselComponent implements OnDestroy {
    private track = viewChild.required<ElementRef<HTMLElement>>('track');
    canLeft = signal(false);
    canRight = signal(false);
    private mo?: MutationObserver;
    private ro?: ResizeObserver;

    constructor() {
        afterNextRender(() => {
            const el = this.track().nativeElement;
            this.mo = new MutationObserver(() => this.update());
            this.mo.observe(el, { childList: true });
            this.ro = new ResizeObserver(() => this.update());
            this.ro.observe(el);
            this.update();
        });
    }

    go(dir: 1 | -1) {
        const el = this.track().nativeElement;
        el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
    }

    update() {
        const el = this.track().nativeElement;
        this.canLeft.set(el.scrollLeft > 8);
        this.canRight.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    }

    ngOnDestroy() {
        this.mo?.disconnect();
        this.ro?.disconnect();
    }
}