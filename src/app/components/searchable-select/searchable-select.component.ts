import { Component, computed, input, output, signal } from '@angular/core';
import { FipeItem } from '../../models/fipe.models';

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  template: `
    <div class="field" [class.field-disabled]="disabled()">
      <label class="field-label" [for]="inputId()">
        {{ label() }}
        @if (loading()) {
          <span class="loading-pill" aria-live="polite">Carregando...</span>
        }
      </label>

      <div class="input-wrap">
        <input
          [id]="inputId()"
          type="text"
          class="search-input"
          autocomplete="off"
          [placeholder]="placeholder()"
          [disabled]="disabled() || loading()"
          [value]="displayText()"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-controls]="listId()"
          role="combobox"
          (focus)="openDropdown()"
          (input)="onQueryInput($event)"
          (keydown.escape)="closeDropdown()"
        />

        @if (selectedId() && !disabled() && !loading()) {
          <button
            type="button"
            class="clear-btn"
            aria-label="Limpar seleção"
            (click)="clearSelection()"
          >
            ✕
          </button>
        }
      </div>

      @if (isOpen() && !disabled() && !loading()) {
        <div class="dropdown" [id]="listId()" role="listbox" [attr.aria-label]="label()">
          @if (filteredItems().length === 0) {
            <p class="empty-option">Nenhuma opção encontrada para "{{ query() }}".</p>
          } @else {
            @for (item of filteredItems(); track item.codigo) {
              <button
                type="button"
                role="option"
                class="option-btn"
                [class.selected]="item.codigo === selectedId()"
                [attr.aria-selected]="item.codigo === selectedId()"
                (click)="choose(item)"
              >
                {{ item.nome }}
              </button>
            }
          }
        </div>
      }
    </div>
  `,
  styles: `
    .field {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .field-disabled {
      opacity: 0.65;
    }

    .field-label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text);
    }

    .loading-pill {
      font-size: 0.74rem;
      font-weight: 500;
      color: var(--primary);
    }

    .input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-input {
      width: 100%;
      padding: 0.68rem 2.2rem 0.68rem 0.85rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--text);
      font-size: 0.94rem;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .search-input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.12);
      outline: none;
    }

    .search-input:disabled {
      background: var(--surface-subtle);
      cursor: not-allowed;
    }

    .clear-btn {
      position: absolute;
      right: 0.5rem;
      width: 1.6rem;
      height: 1.6rem;
      border: none;
      border-radius: 999px;
      background: var(--bg);
      color: var(--text-muted);
      cursor: pointer;
      display: grid;
      place-items: center;
      font-size: 0.75rem;
    }

    .clear-btn:hover {
      background: var(--border);
      color: var(--text);
    }

    .dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: 30;
      max-height: 240px;
      overflow-y: auto;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.14);
      padding: 0.3rem;
    }

    .option-btn {
      width: 100%;
      text-align: left;
      padding: 0.55rem 0.7rem;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--text);
      font-size: 0.9rem;
      cursor: pointer;
    }

    .option-btn:hover,
    .option-btn.selected {
      background: var(--primary-soft);
      color: var(--primary);
      font-weight: 600;
    }

    .empty-option {
      margin: 0;
      padding: 0.75rem;
      font-size: 0.85rem;
      color: var(--text-muted);
      text-align: center;
    }
  `,
})
export class SearchableSelectComponent {
  readonly inputId = input.required<string>();
  readonly label = input.required<string>();
  readonly placeholder = input<string>('Digite para buscar...');
  readonly items = input<FipeItem[]>([]);
  readonly selectedId = input<string>('');
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  readonly selectionChange = output<FipeItem | null>();

  readonly query = signal('');
  readonly isOpen = signal(false);

  readonly listId = computed(() => `${this.inputId()}-listbox`);

  readonly selectedItem = computed(
    () => this.items().find((item) => item.codigo === this.selectedId()) ?? null,
  );

  readonly displayText = computed(() => {
    if (this.isOpen()) {
      return this.query();
    }
    return this.selectedItem()?.nome ?? this.query();
  });

  readonly filteredItems = computed(() => {
    const term = this.normalize(this.query());
    const all = this.items();
    if (!term) return all.slice(0, 80);
    return all.filter((item) => this.normalize(item.nome).includes(term)).slice(0, 80);
  });

  openDropdown(): void {
    if (this.disabled() || this.loading()) return;
    this.query.set('');
    this.isOpen.set(true);
  }

  closeDropdown(): void {
    this.isOpen.set(false);
    this.query.set('');
  }

  onQueryInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    if (!this.isOpen()) {
      this.isOpen.set(true);
    }
  }

  choose(item: FipeItem): void {
    this.selectionChange.emit(item);
    this.isOpen.set(false);
    this.query.set('');
  }

  clearSelection(): void {
    this.query.set('');
    this.isOpen.set(false);
    this.selectionChange.emit(null);
  }

  private normalize(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}
