import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  FipeConsultation,
  VehicleType,
  getVehicleTypeLabel,
} from '../../models/fipe.models';
import { FipeStateService } from '../../services/fipe-state.service';

@Component({
  selector: 'app-historico-page',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <section class="history-page">
      <header class="page-head card">
        <div>
          <h1>Histórico de consultas</h1>
          <p class="subtitle">
            Consultas salvas localmente no navegador para acesso rápido.
          </p>
        </div>
        @if (state.historyCount() > 0) {
          <button type="button" class="btn btn-danger-ghost" (click)="state.clearHistory()">
            Limpar histórico
          </button>
        }
      </header>

      @if (state.historyCount() > 0) {
        <div class="filters card">
          <label class="sr-only" for="history-search">Filtrar histórico</label>
          <input
            id="history-search"
            type="search"
            class="filter-input"
            placeholder="Filtrar por marca, modelo ou código FIPE..."
            [value]="searchTerm()"
            (input)="onSearch($event)"
          />

          <div class="type-filters" role="group" aria-label="Filtrar por categoria">
            <button
              type="button"
              class="chip"
              [class.active]="typeFilter() === 'todos'"
              (click)="typeFilter.set('todos')"
            >
              Todos
            </button>
            <button
              type="button"
              class="chip"
              [class.active]="typeFilter() === 'carros'"
              (click)="typeFilter.set('carros')"
            >
              Carros
            </button>
            <button
              type="button"
              class="chip"
              [class.active]="typeFilter() === 'motos'"
              (click)="typeFilter.set('motos')"
            >
              Motos
            </button>
            <button
              type="button"
              class="chip"
              [class.active]="typeFilter() === 'caminhoes'"
              (click)="typeFilter.set('caminhoes')"
            >
              Caminhões
            </button>
          </div>
        </div>
      }

      @if (state.historyCount() === 0) {
        <div class="empty-state card">
          <h2>Nenhuma consulta registrada</h2>
          <p>Suas pesquisas na Tabela FIPE aparecerão aqui automaticamente.</p>
          <a class="btn btn-primary" routerLink="/">Fazer primeira consulta</a>
        </div>
      } @else if (filteredHistory().length === 0) {
        <div class="empty-state card">
          <h2>Nenhum resultado para o filtro</h2>
          <p>Tente ajustar o termo de busca ou selecionar outra categoria.</p>
        </div>
      } @else {
        <ul class="history-list">
          @for (item of filteredHistory(); track item.id) {
            <li class="history-item card">
              <div class="item-info">
                <div class="item-top">
                  <span class="badge badge-blue">{{ typeLabel(item.tipo) }}</span>
                  <span class="code">FIPE {{ item.detail.CodigoFipe }}</span>
                  <span class="date">{{ item.consultedAt | date: 'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <h2>{{ item.detail.Marca }} — {{ item.detail.Modelo }}</h2>
                <p class="meta">
                  Ano {{ item.detail.AnoModelo === 32000 ? 'Zero KM' : item.detail.AnoModelo }} ·
                  {{ item.detail.Combustivel }} · Ref. {{ item.detail.MesReferencia }}
                </p>
              </div>

              <div class="item-right">
                <strong class="item-price">{{ item.detail.Valor }}</strong>
                <div class="item-actions">
                  <button type="button" class="btn btn-secondary" (click)="reopen(item)">
                    Abrir
                  </button>
                  <button
                    type="button"
                    class="btn btn-accent"
                    [disabled]="!state.isInComparison(item.id) && state.isComparisonFull()"
                    (click)="state.toggleComparison(item)"
                  >
                    {{ state.isInComparison(item.id) ? 'No comparador' : 'Comparar' }}
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger-ghost"
                    (click)="state.removeFromHistory(item.id)"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .history-page {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }

    .page-head {
      padding: 1.4rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .page-head h1 {
      margin: 0;
      font-size: 1.45rem;
    }

    .subtitle {
      margin: 0.25rem 0 0;
      color: var(--text-muted);
      font-size: 0.92rem;
    }

    .filters {
      padding: 1rem;
      display: flex;
      gap: 0.85rem;
      flex-wrap: wrap;
      align-items: center;
    }

    .filter-input {
      flex: 1 1 240px;
      padding: 0.6rem 0.85rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
    }

    .type-filters {
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
    }

    .chip {
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--text-muted);
      padding: 0.42rem 0.8rem;
      border-radius: 999px;
      font-size: 0.84rem;
      font-weight: 600;
      cursor: pointer;
    }

    .chip.active {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
    }

    .empty-state {
      padding: 2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.6rem;
    }

    .empty-state h2 {
      margin: 0;
    }

    .empty-state p {
      margin: 0;
      color: var(--text-muted);
    }

    .history-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .history-item {
      padding: 1.15rem 1.3rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .item-top {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      flex-wrap: wrap;
      margin-bottom: 0.35rem;
    }

    .code,
    .date {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .item-info h2 {
      margin: 0;
      font-size: 1.05rem;
    }

    .meta {
      margin: 0.2rem 0 0;
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .item-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.6rem;
    }

    .item-price {
      font-size: 1.25rem;
      color: var(--accent);
    }

    .item-actions {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }
  `,
})
export class HistoricoPageComponent {
  protected readonly state = inject(FipeStateService);
  private readonly router = inject(Router);

  readonly searchTerm = signal('');
  readonly typeFilter = signal<'todos' | VehicleType>('todos');

  readonly filteredHistory = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const type = this.typeFilter();
    return this.state.history().filter((item) => {
      if (type !== 'todos' && item.tipo !== type) return false;
      if (!term) return true;
      const haystack = `${item.detail.Marca} ${item.detail.Modelo} ${item.detail.CodigoFipe}`.toLowerCase();
      return haystack.includes(term);
    });
  });

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  reopen(item: FipeConsultation): void {
    this.state.setActiveConsultation(item);
    void this.router.navigate(['/']);
  }

  typeLabel(tipo: VehicleType): string {
    return getVehicleTypeLabel(tipo);
  }
}
