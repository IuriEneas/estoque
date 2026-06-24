import { Injectable, signal, computed } from '@angular/core';
import { Product, calcStatus, ProductStatus } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private nextId = 8;

  readonly products = signal<Product[]>([
    { id: 1, nome: 'Notebook Dell XPS 15',        categoria: 'Eletrônicos',   quantidade: 15, preco: 8500 },
    { id: 2, nome: 'Mouse Logitech MX Master 3',  categoria: 'Periféricos',   quantidade: 42, preco: 450  },
    { id: 3, nome: 'Teclado Mecânico Keychron K2', categoria: 'Periféricos',   quantidade: 8,  preco: 680  },
    { id: 4, nome: 'Monitor LG UltraWide 29"',    categoria: 'Eletrônicos',   quantidade: 0,  preco: 3200 },
    { id: 5, nome: 'Webcam Logitech C920 HD',     categoria: 'Periféricos',   quantidade: 23, preco: 520  },
    { id: 6, nome: 'SSD Samsung 870 EVO 1TB',     categoria: 'Armazenamento', quantidade: 31, preco: 380  },
    { id: 7, nome: 'Headset HyperX Cloud II',     categoria: 'Áudio',         quantidade: 5,  preco: 620  },
  ]);

  readonly selectedProduct = signal<Product | null>(null);

  readonly totalValue = computed(() =>
    this.products().reduce((sum, p) => sum + p.quantidade * p.preco, 0)
  );

  readonly totalItems = computed(() =>
    this.products().reduce((sum, p) => sum + p.quantidade, 0)
  );

  readonly statusCounts = computed(() => {
    const counts: Record<ProductStatus, number> = { ativo: 0, baixo: 0, inativo: 0 };
    this.products().forEach(p => counts[calcStatus(p.quantidade)]++);
    return counts;
  });

  readonly byCategory = computed(() => {
    const map: Record<string, { qty: number; val: number; count: number }> = {};
    this.products().forEach(p => {
      if (!map[p.categoria]) map[p.categoria] = { qty: 0, val: 0, count: 0 };
      map[p.categoria].qty += p.quantidade;
      map[p.categoria].val += p.quantidade * p.preco;
      map[p.categoria].count++;
    });
    return map;
  });

  add(data: Omit<Product, 'id'>): void {
    const product: Product = { ...data, id: this.nextId++ };
    this.products.update(list => [...list, product]);
  }

  update(id: number, data: Omit<Product, 'id'>): void {
    this.products.update(list =>
      list.map(p => p.id === id ? { ...p, ...data } : p)
    );
    const sel = this.selectedProduct();
    if (sel?.id === id) {
      this.selectedProduct.set({ ...sel, ...data });
    }
  }

  delete(id: number): void {
    this.products.update(list => list.filter(p => p.id !== id));
    if (this.selectedProduct()?.id === id) {
      this.selectedProduct.set(null);
    }
  }

  select(product: Product | null): void {
    const current = this.selectedProduct();
    this.selectedProduct.set(current?.id === product?.id ? null : product);
  }

  updateCategoryName(oldName: string, newName: string): void {
    this.products.update(list =>
      list.map(p => p.categoria === oldName ? { ...p, categoria: newName } : p)
    );
  }

  clearCategory(name: string): void {
    this.products.update(list =>
      list.map(p => p.categoria === name ? { ...p, categoria: 'Sem Categoria' } : p)
    );
  }

  countByCategory(name: string): number {
    return this.products().filter(p => p.categoria === name).length;
  }
}
