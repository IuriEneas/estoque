import { Injectable, signal, computed } from '@angular/core';
import { AppWindow, WindowType } from '../models/window.model';

interface OpenWindowOpts {
  title: string;
  icon: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

@Injectable({ providedIn: 'root' })
export class WindowManagerService {
  private maxZ = 10;

  readonly windows = signal<AppWindow[]>([]);

  readonly openWindows = computed(() => this.windows());

  getWindow(type: WindowType): AppWindow | undefined {
    return this.windows().find(w => w.type === type);
  }

  open(type: WindowType, opts: OpenWindowOpts): void {
    const existing = this.getWindow(type);
    if (existing) {
      this.focus(existing.id);
      return;
    }
    const id = Date.now();
    const zIndex = ++this.maxZ;
    const win: AppWindow = { id, type, zIndex, minimized: false, maximized: false, ...opts };
    this.windows.update(list => [...list, win]);
  }

  close(id: number): void {
    this.windows.update(list => list.filter(w => w.id !== id));
  }

  closeByType(type: WindowType): void {
    const win = this.getWindow(type);
    if (win) this.close(win.id);
  }

  focus(id: number): void {
    const zIndex = ++this.maxZ;
    this.windows.update(list =>
      list.map(w => w.id === id ? { ...w, zIndex, minimized: false } : w)
    );
  }

  minimize(id: number): void {
    this.windows.update(list =>
      list.map(w => w.id === id ? { ...w, minimized: true } : w)
    );
  }

  toggleMaximize(id: number): void {
    const win = this.windows().find(w => w.id === id);
    if (!win) return;
    const newZ = Math.max(++this.maxZ, 200);
    if (win.maximized) {
      const rs = win.restoreState || { x: 120, y: 60, w: 640, h: 460 };
      this.windows.update(list =>
        list.map(w => w.id === id ? { ...w, maximized: false, x: rs.x, y: rs.y, w: rs.w, h: rs.h, zIndex: newZ } : w)
      );
    } else {
      this.windows.update(list =>
        list.map(w => w.id === id ? { ...w, maximized: true, restoreState: { x: w.x, y: w.y, w: w.w, h: w.h }, zIndex: newZ } : w)
      );
    }
  }

  updatePosition(id: number, x: number, y: number): void {
    this.windows.update(list =>
      list.map(w => w.id === id ? { ...w, x, y } : w)
    );
  }

  updateSize(id: number, x: number, y: number, w: number, h: number): void {
    this.windows.update(list =>
      list.map(win => win.id === id ? { ...win, x, y, w, h } : win)
    );
  }
}
