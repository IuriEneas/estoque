import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { WindowManagerService } from '../../services/window-manager.service';
import { Product, calcStatus, formatCurrency, STATUS_COLORS } from '../../models/product.model';

@Component({
  selector: 'app-product-table',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toolbar">
      <button class="btn btn-new" (click)="openNew()">+ NOVO</button>
      <button class="btn btn-edit" [class.disabled]="!ps.selectedProduct()" (click)="openEdit()">✏ EDITAR</button>
      <button class="btn btn-delete" [class.disabled]="!ps.selectedProduct()" (click)="openDelete()">🗑 EXCLUIR</button>
      <div class="search-area">
        <input type="text" placeholder="🔍 buscar..." [(ngModel)]="query" class="search-input" />
        <span class="count">{{ filtered.length }}/{{ ps.products().length }}</span>
      </div>
    </div>

    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th class="col-id">#</th>
            <th class="col-nome">PRODUTO</th>
            <th class="col-cat">CATEGORIA</th>
            <th class="col-center">QTD</th>
            <th class="col-center">PREÇO</th>
            <th class="col-center">STATUS</th>
            <th class="col-center">⚡</th>
          </tr>
        </thead>
        <tbody>
          @if (filtered.length === 0) {
            <tr><td colspan="7" class="empty">— nenhum produto encontrado —</td></tr>
          }
          @for (p of filtered; track p.id; let i = $index) {
            <tr
              [class.selected]="ps.selectedProduct()?.id === p.id"
              [class.even]="i % 2 === 0"
              (click)="ps.select(p)"
            >
              <td class="col-id">#{{ p.id }}</td>
              <td class="col-nome">{{ p.nome }}</td>
              <td class="col-cat">{{ p.categoria }}</td>
              <td class="col-qty" [class.qty-zero]="p.quantidade === 0" [class.qty-low]="p.quantidade > 0 && p.quantidade < 10">{{ p.quantidade }}</td>
              <td class="col-preco">{{ fmtCurrency(p.preco) }}</td>
              <td class="col-status">
                <span class="status-badge" [style.background]="statusColor(p.quantidade)">{{ statusLabel(p.quantidade) }}</span>
              </td>
              <td class="col-actions">
                <button class="action-btn edit" (click)="editProduct(p, $event)">✏</button>
                <button class="action-btn delete" (click)="deleteProduct(p, $event)">🗑</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; flex: 1; overflow: hidden; }
    .toolbar {
      padding: 7px 10px; border-bottom: 2.5px solid #000;
      background: #e8e4da; display: flex; gap: 7px; align-items: center; flex-shrink: 0;
    }
    .btn {
      padding: 5px 11px; border: 2.5px solid #000; cursor: pointer;
      font-family: inherit; font-size: 10px; font-weight: 700; box-shadow: 2px 2px 0 #000;
    }
    .btn-new { background: #a8e063; }
    .btn-edit { background: #ffd166; }
    .btn-delete { background: #ff6b6b; }
    .btn.disabled { background: #c8c4bc; cursor: default; box-shadow: none; opacity: 0.5; }
    .search-area { margin-left: auto; display: flex; gap: 8px; align-items: center; }
    .search-input {
      padding: 4px 8px; border: 2px solid #000; background: #fff;
      font-family: inherit; font-size: 10px; width: 140px; outline: none;
    }
    .count { font-size: 9px; color: #888; white-space: nowrap; }

    .table-scroll { flex: 1; overflow-y: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    thead tr { background: #1a1a1a; color: #f5f2ea; position: sticky; top: 0; }
    th {
      padding: 9px 10px; font-weight: 700; font-size: 9px;
      letter-spacing: 0.5px; white-space: nowrap; background: #1a1a1a;
      border-right: 1px solid #333;
    }
    th:last-child { border-right: none; }
    td { padding: 7px 10px; border-right: 1px solid #d4d0c5; }
    td:last-child { border-right: none; }
    tr { border-bottom: 1.5px solid #d4d0c5; cursor: pointer; }
    tbody tr.even { background: #f5f2ea; }
    tbody tr:not(.even) { background: #ece9e0; }
    tbody tr.selected { background: #e0d5b8; }

    .col-id { color: #999; font-size: 9px; text-align: center; }
    .col-nome { font-weight: 600; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .col-cat { color: #555; text-align: center; font-size: 10px; }
    .col-qty { font-weight: 700; text-align: center; }
    .col-qty.qty-zero { color: #c00; }
    .col-qty.qty-low { color: #996600; }
    .col-preco { text-align: right; font-variant-numeric: tabular-nums; padding-right: 14px !important; }
    .col-status { text-align: center; }
    .col-center { text-align: center; }
    .col-actions { text-align: center; padding: 5px 8px !important; }
    .empty { text-align: center; padding: 28px !important; color: #888; font-size: 11px; }

    .status-badge {
      border: 2px solid #000; padding: 2px 7px;
      font-size: 9px; font-weight: 700; display: inline-block;
    }
    .action-btn {
      padding: 3px 8px; border: 1.5px solid #000; cursor: pointer;
      font-family: inherit; font-size: 9px; font-weight: 600; box-shadow: 1px 1px 0 #000;
      margin: 0 2px;
    }
    .action-btn.edit { background: #ffd166; }
    .action-btn.delete { background: #ff6b6b; }
  `]
})
export class ProductTableComponent {
  ps = inject(ProductService);
  private wm = inject(WindowManagerService);
  query = '';

  get filtered(): Product[] {
    const q = this.query.toLowerCase();
    if (!q) return this.ps.products();
    return this.ps.products().filter(p =>
      p.nome.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q)
    );
  }

  fmtCurrency = formatCurrency;
  statusColor = (qty: number) => STATUS_COLORS[calcStatus(qty)];
  statusLabel = (qty: number) => calcStatus(qty).toUpperCase();

  openNew(): void {
    this.wm.open('new', { title: 'Novo Produto.exe', icon: '📝', x: 220, y: 100, w: 480, h: 480 });
  }

  openEdit(): void {
    const sel = this.ps.selectedProduct();
    if (sel) this.wm.open('edit', { title: 'Editar Produto.exe', icon: '✏️', x: 260, y: 120, w: 480, h: 450 });
  }

  openDelete(): void {
    const sel = this.ps.selectedProduct();
    if (sel) this.wm.open('delete', { title: 'Confirmar Exclusão.exe', icon: '⚠️', x: 360, y: 180, w: 400, h: 260 });
  }

  editProduct(p: Product, e: MouseEvent): void {
    e.stopPropagation();
    this.ps.select(p);
    this.wm.open('edit', { title: 'Editar Produto.exe', icon: '✏️', x: 260, y: 120, w: 480, h: 450 });
  }

  deleteProduct(p: Product, e: MouseEvent): void {
    e.stopPropagation();
    this.ps.select(p);
    this.wm.open('delete', { title: 'Confirmar Exclusão.exe', icon: '⚠️', x: 360, y: 180, w: 400, h: 260 });
  }
}
