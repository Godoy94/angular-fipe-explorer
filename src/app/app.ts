import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FipeStateService } from './services/fipe-state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" routerLink="/">
            <span class="brand-mark" aria-hidden="true">FIPE</span>
            <span class="brand-text">Tabela FIPE Explorer</span>
          </a>

          <nav class="nav" aria-label="Navegação principal">
            <a
              routerLink="/"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="nav-link"
            >
              Consulta
            </a>
            <a routerLink="/comparar" routerLinkActive="active" class="nav-link">
              Comparar
              @if (state.comparisonCount() > 0) {
                <span class="nav-pill">{{ state.comparisonCount() }}</span>
              }
            </a>
            <a routerLink="/historico" routerLinkActive="active" class="nav-link">
              Histórico
              @if (state.historyCount() > 0) {
                <span class="nav-pill">{{ state.historyCount() }}</span>
              }
            </a>
          </nav>
        </div>
      </header>

      <main class="main-content">
        <router-outlet />
      </main>

      <footer class="footer">
        <p>
          Dados públicos fornecidos pela
          <a href="https://deividfortuna.github.io/fipe/" target="_blank" rel="noopener noreferrer">
            API Pública FIPE (Parallelum)
          </a>
          · Construído em Angular 22.
        </p>
      </footer>
    </div>
  `,
  styles: `
    .shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      background: #0f172a;
      color: #ffffff;
      border-bottom: 1px solid #1e293b;
      position: sticky;
      top: 0;
      z-index: 40;
    }

    .topbar-inner {
      max-width: 1120px;
      margin: 0 auto;
      padding: 0.85rem 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      color: #ffffff;
      text-decoration: none;
      font-weight: 700;
      font-size: 1.05rem;
    }

    .brand-mark {
      background: #2563eb;
      color: #ffffff;
      padding: 0.25rem 0.55rem;
      border-radius: 6px;
      font-size: 0.78rem;
      letter-spacing: 0.06em;
    }

    .nav {
      display: flex;
      gap: 0.45rem;
      align-items: center;
    }

    .nav-link {
      color: #cbd5e1;
      text-decoration: none;
      padding: 0.45rem 0.85rem;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .nav-link:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
    }

    .nav-link.active {
      background: #1d4ed8;
      color: #ffffff;
    }

    .nav-pill {
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
      font-size: 0.72rem;
      padding: 0.05rem 0.45rem;
      border-radius: 999px;
    }

    .main-content {
      flex: 1;
      width: 100%;
      max-width: 1120px;
      margin: 0 auto;
      padding: 1.5rem 1.25rem 2.5rem;
    }

    .footer {
      text-align: center;
      padding: 1.15rem;
      color: var(--text-muted);
      font-size: 0.84rem;
      border-top: 1px solid var(--border);
      background: var(--surface);
    }

    .footer a {
      color: var(--primary);
      text-decoration: none;
      font-weight: 600;
    }
  `,
})
export class App {
  protected readonly state = inject(FipeStateService);
}
