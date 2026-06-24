export interface Product {
  id: number;
  nome: string;
  categoria: string;
  quantidade: number;
  preco: number;
}

export type ProductStatus = 'ativo' | 'baixo' | 'inativo';

export function calcStatus(quantidade: number): ProductStatus {
  if (quantidade === 0) return 'inativo';
  if (quantidade < 10) return 'baixo';
  return 'ativo';
}

export function formatCurrency(value: number): string {
  return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

export const STATUS_COLORS: Record<ProductStatus, string> = {
  ativo: '#a8e063',
  baixo: '#ffd166',
  inativo: '#ff6b6b',
};
