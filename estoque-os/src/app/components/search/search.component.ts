import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { calcStatus, formatCurrency, STATUS_COLORS, ProductStatus } from '../../models/product.model';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="search-bar">
      <div class="search-row">
        <input
          type="text"
          placeholder="🔍  Pesquisar produto ou categoria..."
          [(ngModel)]="query"
          class="search-input"
        />
        @if (hasFilters) {
          <button class="btn-clear" (click)="clearAll()">✕ LIMPAR</button>
        }
      </div>
    </div>

    <div class="slicers">
      <div class="slicer-title">SLICER — CATEGORIA</div>
      <div class="slicer-chips">
        @for (cat of cs.categories(); track cat) {
          <div
            class="chip"
            [class.active]="selectedCats.includes(cat)"
            (click)="toggleCat(cat)"
          >{{ cat }}</div>
        }
      </div>
      <div class="slicer-title mt">SLICER — STATUS</div>
      <div class="slicer-chips">
        @for (st of statuses; track st) {
          <div
            class="chip status-chip"
            [class.active]="selectedStatuses.includes(st)"
            [style.--active-bg]="statusColors[st]"
            (click)="toggleStatus(st)"
          >{{ st.toUpperCase() }}</div>
        }
      </div>
    </div>

    <div class="results">
      @if (filtered.length === 0) {
        <div class="empty">— nenhum resultado para estes filtros —</div>
      } @else {
        <table>
          <thead>
            <tr>
              <th class="left">PRODUTO</th>
              <th>CATEGORIA</th>
              <th>QTD</th>
              <th>PREÇO</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            @for (p of filtered; track p.id; let i = $index) {
              <tr [class.even]="i % 2 === 0">
                <td class="left bold">{{ p.nome }}</td>
                <td class="center cat-text">{{ p.categoria }}</td>
                <td class="center bold" [class.qty-zero]="p.quantidade === 0" [class.qty-low]="p.quantidade > 0 && p.quantidade < 10">{{ p.quantidade }}</td>
                <td class="right tabnum">{{ fmt(p.preco) }}</td>
                <td class="center">
                  <span class="status-badge" [style.background]="statusColor(p.quantidade)">{{ statusLabel(p.quantidade) }}</span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>

    <div class="footer">
      {{ filtered.length }} resultado{{ filtered.length !== 1 ? 's' : '' }}
      de {{ ps.products().length }} produtos{{ hasFilters ? ' · filtros ativos' : '' }}
    </div>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; flex: 1; overflow: hidden; }
    .search-bar {
      padding: 10px 12px; border-bottom: 2.5px solid #000;
      background: #e8e4da; flex-shrink: 0;
    }
    .search-row { display: flex; gap: 8px; }
    .search-input {
      flex: 1; padding: 7px 12px; border: 2.5px solid #000;
      font-family: inherit; font-size: 11px; outline: none; background: #fff;
    }
    .btn-clear {
      padding: 7px 12px; background: #ff6b6b; border: 2.5px solid #000;
      cursor: pointer; font-family: inherit; font-size: 9px; font-weight: 700;
    }
    .slicers {
      padding: 9px 12px; border-bottom: 2px solid #d4d0c5;
      background: #f0ede4; flex-shrink: 0;
    }
    .slicer-title {
      font-size: 9px; font-weight: 700; color: #777;
      text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 5px;
    }
    .mt { margin-top: 9px; }
    .slicer-chips { display: flex; flex-wrap: wrap; gap: 5px; }
    .chip {
      padding: 4px 11px; border: 2px solid #000;
      background: #fff; color: #333; cursor: pointer;
      font-size: 9px; font-weight: 700; user-select: none;
    }
    .chip.active { background: #1a1a1a; color: #a8e063; box-shadow: 2px 2px 0 #000; }
    .status-chip.active { background: var(--active-bg); color: #1a1a1a; }

    .results { flex: 1; overflow-y: auto; }
    .empty { padding: 36px; text-align: center; color: #aaa; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    thead tr { background: #1a1a1a; color: #f5f2ea; position: sticky; top: 0; }
    th { padding: 8px 10px; font-weight: 700; font-size: 9px; border-right: 1px solid #333; text-align: center; background: #1a1a1a; }
    th:last-child { border-right: none; }
    th.left { text-align: left; }
    td { padding: 7px 10px; border-right: 1px solid #d4d0c5; }
    td:last-child { border-right: none; }
    tr { border-bottom: 1.5px solid #d4d0c5; }
    tr.even { background: #f5f2ea; }
    tr:not(.even) { background: #ece9e0; }
    .center { text-align: center; }
    .right { text-align: right; }
    .left { text-align: left; }
    .bold { font-weight: 600; }
    .tabnum { font-variant-numeric: tabular-nums; padding-right: 14px; }
    .cat-text { font-size: 10px; color: #555; }
    .qty-zero { color: #c00 !important; }
    .qty-low { color: #996600 !important; }
    .status-badge {
      border: 2px solid #000; padding: 2px 7px;
      font-size: 9px; font-weight: 700; display: inline-block;
    }
    .footer {
      padding: 4px 12px; border-top: 2px solid #d4d0c5;
      background: #e8e4da; font-size: 9px; color: #888; flex-shrink: 0;
    }
  `]
})
export class SearchComponent {
  ps = inject(ProductService);
  cs = inject(CategoryService);

  query = '';
  selectedCats: string[] = [];
  selectedStatuses: ProductStatus[] = [];
  statuses: ProductStatus[] = ['ativo', 'baixo', 'inativo'];
  statusColors = STATUS_COLORS;
  fmt = formatCurrency;

  statusColor = (qty: number) => STATUS_COLORS[calcStatus(qty)];
  statusLabel = (qty: number) => calcStatus(qty).toUpperCase();

  get hasFilters(): boolean {
    return !!this.query || this.selectedCats.length > 0 || this.selectedStatuses.length > 0;
  }

  get filtered() {
    let result = this.ps.products();
    const q = this.query.toLowerCase();
    if (q) result = result.filter(p => p.nome.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q));
    if (this.selectedCats.length) result = result.filter(p => this.selectedCats.includes(p.categoria));
    if (this.selectedStatuses.length) result = result.filter(p => this.selectedStatuses.includes(calcStatus(p.quantidade)));
    return result;
  }

  toggleCat(cat: string): void {
    const idx = this.selectedCats.indexOf(cat);
    if (idx >= 0) this.selectedCats.splice(idx, 1);
    else this.selectedCats.push(cat);
  }

  toggleStatus(st: ProductStatus): void {
    const idx = this.selectedStatuses.indexOf(st);
    if (idx >= 0) this.selectedStatuses.splice(idx, 1);
    else this.selectedStatuses.push(st);
  }

  clearAll(): void {
    this.query = '';
    this.selectedCats = [];
    this.selectedStatuses = [];
  }
}
