import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { MatchingService, type MatchEntry } from '../core/services/matching.service';
import { THRESHOLD } from '../core/matching/matching';

@Component({
  selector: 'app-matches',
  templateUrl: 'matches.page.html',
  styleUrls: ['matches.page.scss'],
  imports: [IonContent, RouterLink],
})
export class MatchesPage {
  private matching = inject(MatchingService);

  readonly threshold = THRESHOLD;
  entries = signal<MatchEntry[]>([]);
  loading = signal(true);
  error = signal('');
  showAll = signal(false);
  skeletons = [1, 2, 3];

  visible = computed(() =>
    this.showAll() ? this.entries() : this.entries().filter((e) => e.score > THRESHOLD),
  );

  async ionViewWillEnter() {
    this.loading.set(true);
    this.error.set('');
    try {
      this.entries.set(await this.matching.compute());
    } catch (e) {
      console.error('Matching :', e);
      this.error.set('Impossible de calculer les matchs.');
    } finally {
      this.loading.set(false);
    }
  }
}