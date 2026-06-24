import { Injectable, signal } from '@angular/core';
import { WindowType } from '../models/window.model';

export interface IconPosition {
  x: number;
  y: number;
}

@Injectable({ providedIn: 'root' })
export class DesktopService {
  readonly wallpaper = signal<string | null>(null);

  readonly iconPositions = signal<Record<string, IconPosition>>({
    table:      { x: 18, y: 24  },
    new:        { x: 18, y: 108 },
    edit:       { x: 18, y: 192 },
    delete:     { x: 18, y: 276 },
    report:     { x: 18, y: 360 },
    categories: { x: 18, y: 444 },
    search:     { x: 18, y: 528 },
    wallpaper:  { x: 18, y: 612 },
  });

  setWallpaper(dataUrl: string): void {
    this.wallpaper.set(dataUrl);
  }

  removeWallpaper(): void {
    this.wallpaper.set(null);
  }

  updateIconPosition(type: string, pos: IconPosition): void {
    this.iconPositions.update(positions => ({ ...positions, [type]: pos }));
  }
}
