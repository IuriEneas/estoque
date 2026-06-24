export type WindowType = 'table' | 'new' | 'edit' | 'delete' | 'report' | 'categories' | 'search' | 'wallpaper';

export interface AppWindow {
  id: number;
  type: WindowType;
  title: string;
  icon: string;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  restoreState?: { x: number; y: number; w: number; h: number };
}

export const WINDOW_TITLE_BG: Record<WindowType, string> = {
  table: '#1a1a1a',
  new: '#1a3d25',
  edit: '#3d2600',
  delete: '#3d0000',
  report: '#1a1a4d',
  categories: '#0e3333',
  search: '#3d3000',
  wallpaper: '#3d1133',
};

export const WINDOW_ACCENT: Record<WindowType, string> = {
  table: '#a8e063',
  new: '#a8e063',
  edit: '#ffd166',
  delete: '#ff6b6b',
  report: '#c4b5fd',
  categories: '#67e8f9',
  search: '#fbbf24',
  wallpaper: '#f9a8d4',
};

export interface IconDef {
  type: WindowType;
  icon: string;
  label: string;
  bg: string;
}

export const ICON_DEFS: IconDef[] = [
  { type: 'table',      icon: '🗂️', label: 'Manter.exe',       bg: '#a8e063' },
  { type: 'new',        icon: '📝', label: 'Novo.exe',          bg: '#ffd166' },
  { type: 'edit',       icon: '✏️', label: 'Editar.exe',        bg: '#ef8c4f' },
  { type: 'delete',     icon: '🗑️', label: 'Excluir.exe',       bg: '#ff6b6b' },
  { type: 'report',     icon: '📊', label: 'Relatório.sys',     bg: '#c4b5fd' },
  { type: 'categories', icon: '🏷️', label: 'Categorias.exe',    bg: '#67e8f9' },
  { type: 'search',     icon: '🔍', label: 'Buscar.exe',        bg: '#fbbf24' },
  { type: 'wallpaper',  icon: '🖼️', label: 'Papel de Parede',   bg: '#f9a8d4' },
];
