import { Injectable, computed, signal } from '@angular/core';
import { FipeConsultation } from '../models/fipe.models';

export const HISTORY_STORAGE_KEY = 'fipe-explorer:history:v1';
export const COMPARISON_STORAGE_KEY = 'fipe-explorer:comparison:v1';
export const MAX_COMPARISON_ITEMS = 3;
export const MAX_HISTORY_ITEMS = 30;

@Injectable({ providedIn: 'root' })
export class FipeStateService {
  private readonly historySignal = signal<FipeConsultation[]>(
    this.readFromStorage(HISTORY_STORAGE_KEY),
  );
  private readonly comparisonSignal = signal<FipeConsultation[]>(
    this.readFromStorage(COMPARISON_STORAGE_KEY).slice(0, MAX_COMPARISON_ITEMS),
  );
  private readonly activeConsultationSignal = signal<FipeConsultation | null>(null);

  readonly history = this.historySignal.asReadonly();
  readonly comparison = this.comparisonSignal.asReadonly();
  readonly activeConsultation = this.activeConsultationSignal.asReadonly();

  readonly historyCount = computed(() => this.historySignal().length);
  readonly comparisonCount = computed(() => this.comparisonSignal().length);
  readonly isComparisonFull = computed(
    () => this.comparisonSignal().length >= MAX_COMPARISON_ITEMS,
  );

  readonly cheapestComparisonId = computed(() => {
    const items = this.comparisonSignal();
    if (items.length < 2) return null;
    return items.reduce((min, item) => (item.numericPrice < min.numericPrice ? item : min)).id;
  });

  readonly mostExpensiveComparisonId = computed(() => {
    const items = this.comparisonSignal();
    if (items.length < 2) return null;
    return items.reduce((max, item) => (item.numericPrice > max.numericPrice ? item : max)).id;
  });

  readonly comparisonPriceSpread = computed(() => {
    const items = this.comparisonSignal();
    if (items.length < 2) return 0;
    const prices = items.map((i) => i.numericPrice);
    return Math.max(...prices) - Math.min(...prices);
  });

  setActiveConsultation(consultation: FipeConsultation | null): void {
    this.activeConsultationSignal.set(consultation);
  }

  recordConsultation(consultation: FipeConsultation): void {
    this.activeConsultationSignal.set(consultation);
    const filtered = this.historySignal().filter((item) => item.id !== consultation.id);
    const updated = [consultation, ...filtered].slice(0, MAX_HISTORY_ITEMS);
    this.historySignal.set(updated);
    this.writeToStorage(HISTORY_STORAGE_KEY, updated);
  }

  removeFromHistory(id: string): void {
    const updated = this.historySignal().filter((item) => item.id !== id);
    this.historySignal.set(updated);
    this.writeToStorage(HISTORY_STORAGE_KEY, updated);
  }

  clearHistory(): void {
    this.historySignal.set([]);
    this.writeToStorage(HISTORY_STORAGE_KEY, []);
  }

  isInComparison(id: string): boolean {
    return this.comparisonSignal().some((item) => item.id === id);
  }

  toggleComparison(consultation: FipeConsultation): 'added' | 'removed' | 'full' {
    if (this.isInComparison(consultation.id)) {
      this.removeFromComparison(consultation.id);
      return 'removed';
    }
    if (this.comparisonSignal().length >= MAX_COMPARISON_ITEMS) {
      return 'full';
    }
    const updated = [...this.comparisonSignal(), consultation];
    this.comparisonSignal.set(updated);
    this.writeToStorage(COMPARISON_STORAGE_KEY, updated);
    return 'added';
  }

  removeFromComparison(id: string): void {
    const updated = this.comparisonSignal().filter((item) => item.id !== id);
    this.comparisonSignal.set(updated);
    this.writeToStorage(COMPARISON_STORAGE_KEY, updated);
  }

  clearComparison(): void {
    this.comparisonSignal.set([]);
    this.writeToStorage(COMPARISON_STORAGE_KEY, []);
  }

  private readFromStorage(key: string): FipeConsultation[] {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as FipeConsultation[]) : [];
    } catch {
      return [];
    }
  }

  private writeToStorage(key: string, items: FipeConsultation[]): void {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(items));
    } catch {
      // Ignore quota or privacy mode errors
    }
  }
}
