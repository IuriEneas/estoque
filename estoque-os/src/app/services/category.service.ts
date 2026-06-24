import { Injectable, inject, signal } from '@angular/core';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private productService = inject(ProductService);

  readonly categories = signal<string[]>([
    'Eletrônicos', 'Periféricos', 'Armazenamento', 'Áudio'
  ]);

  ensureCategory(name: string): void {
    if (name && !this.categories().includes(name)) {
      this.categories.update(list => [...list, name]);
    }
  }

  add(name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed || this.categories().includes(trimmed)) return false;
    this.categories.update(list => [...list, trimmed]);
    return true;
  }

  rename(oldName: string, newName: string): boolean {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName || this.categories().includes(trimmed)) return false;
    this.categories.update(list => list.map(c => c === oldName ? trimmed : c));
    this.productService.updateCategoryName(oldName, trimmed);
    return true;
  }

  delete(name: string): void {
    this.categories.update(list => list.filter(c => c !== name));
    this.productService.clearCategory(name);
  }
}
