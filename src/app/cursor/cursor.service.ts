import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CursorService {
  enabled = signal(true);

  constructor() {
    const saved = localStorage.getItem('velji-cursor-disabled');
    this.enabled.set(saved !== 'true');
  }

  toggle(): boolean {
    const next = !this.enabled();
    this.enabled.set(next);
    localStorage.setItem('velji-cursor-disabled', String(!next));
    return next;
  }

  setEnabled(value: boolean): void {
    this.enabled.set(value);
    localStorage.setItem('velji-cursor-disabled', String(!value));
  }
}
