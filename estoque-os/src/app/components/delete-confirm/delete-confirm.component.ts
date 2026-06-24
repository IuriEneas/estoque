import { Component, inject } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { WindowManagerService } from '../../services/window-manager.service';

@Component({
  selector: 'app-delete-confirm',
  standalone: true,
  template: `
    <div class="content">
      <div class="icon">⚠️</div>
      <div class="title">Confirmar Exclusão</div>
      <div class="subtitle">Esta ação não pode ser desfeita. Excluir:</div>
      <div class="product-name">{{ ps.selectedProduct()?.nome || '' }}</div>
      <div class="actions">
        <button class="btn-confirm" (click)="confirm()">🗑 SIM, EXCLUIR</button>
        <button class="btn-cancel" (click)="cancel()">CANCELAR</button>
      </div>
    </div>
  `,
  styles: [`
    :host { display: flex; flex: 1; }
    .content {
      flex: 1; padding: 24px; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 14px; text-align: center;
    }
    .icon { font-size: 44px; }
    .title { font-size: 13px; font-weight: 700; }
    .subtitle { font-size: 11px; color: #666; }
    .product-name {
      background: #e8e4da; border: 2.5px solid #000;
      padding: 10px 20px; font-size: 12px; font-weight: 600;
      width: 100%; max-width: 320px;
    }
    .actions { display: flex; gap: 10px; }
    .btn-confirm {
      padding: 9px 20px; background: #ff6b6b; border: 2.5px solid #000;
      cursor: pointer; font-family: inherit; font-size: 11px; font-weight: 700;
      box-shadow: 3px 3px 0 #000;
    }
    .btn-cancel {
      padding: 9px 18px; background: transparent; border: 2.5px solid #000;
      cursor: pointer; font-family: inherit; font-size: 11px;
    }
  `]
})
export class DeleteConfirmComponent {
  ps = inject(ProductService);
  private wm = inject(WindowManagerService);

  confirm(): void {
    const p = this.ps.selectedProduct();
    if (p) this.ps.delete(p.id);
    this.wm.closeByType('delete');
  }

  cancel(): void {
    this.wm.closeByType('delete');
  }
}
