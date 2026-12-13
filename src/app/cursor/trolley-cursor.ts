import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, Renderer2, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { NgZone } from '@angular/core';
import { CursorService } from './cursor.service';

@Component({
  selector: 'app-trolley-cursor',
  template: `
    <div #cursor class="trolley-cursor" [class.is-hidden]="!isEnabled()" aria-hidden="true">
      <div class="trolley-body">
        <span class="trolley-wheel wheel-left"></span>
        <span class="trolley-wheel wheel-right"></span>
        <span class="trolley-handle"></span>
        <span class="trolley-basket"></span>
      </div>
    </div>
  `,
  styles: [
    `
      :host { position: fixed; inset: 0; overflow: clip; pointer-events: none; z-index: 2147483647; }
      .trolley-cursor {
        position: fixed;
        left: -100px;
        top: -100px;
        width: 36px;
        height: 36px;
        transform: translate(-50%, -50%);
        transition: transform 0.15s ease, opacity 0.2s ease;
        opacity: 1;
        will-change: left, top;
      }
      .trolley-cursor.is-hidden {
        opacity: 0;
        visibility: hidden;
      }
      .trolley-cursor.is-hovering {
        transform: translate(-50%, -50%) scale(1.1);
      }
      .trolley-body {
        position: relative;
        width: 36px;
        height: 36px;
        border-radius: 12px;
        background: rgba(32, 77, 50, 0.94);
        box-shadow: 0 10px 24px rgba(32, 77, 50, 0.25);
        border: 2px solid rgba(255,255,255,0.8);
      }
      .trolley-basket {
        position: absolute;
        left: 7px;
        top: 9px;
        width: 18px;
        height: 12px;
        border: 2px solid rgba(255,255,255,0.9);
        border-radius: 4px;
        background: rgba(255,255,255,0.08);
      }
      .trolley-handle {
        position: absolute;
        right: 4px;
        top: 4px;
        width: 14px;
        height: 12px;
        border: 3px solid rgba(230, 242, 220, 0.9);
        border-bottom: none;
        border-radius: 10px 10px 0 0;
        transform: rotate(18deg);
      }
      .trolley-wheel {
        position: absolute;
        bottom: -5px;
        width: 7px;
        height: 7px;
        background: #cfe9d3;
        border-radius: 50%;
      }
      .wheel-left { left: 7px; }
      .wheel-right { right: 7px; }
      @media (pointer: coarse) {
        .trolley-cursor { display: none; }
      }
      @media (prefers-reduced-motion: reduce) {
        .trolley-cursor { transition: none; }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrolleyCursor implements OnInit, OnDestroy {
  @ViewChild('cursor', { static: true }) private cursorElement!: ElementRef<HTMLDivElement>;

  private readonly cursorService = inject(CursorService);
  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly prefersReducedMotion =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  private readonly coarsePointer =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)')
      : null;
  private readonly reducedMotion = signal(this.prefersReducedMotion?.matches ?? false);
  private readonly isCoarsePointer = signal(this.coarsePointer?.matches ?? false);
  readonly isEnabled = computed(() => this.cursorService.enabled() && !this.reducedMotion() && !this.isCoarsePointer());
  private readonly removeListeners: Array<() => void> = [];
  private pointerX = -100;
  private pointerY = -100;
  private animationFrame = 0;

  private readonly onMotionChange = (event: MediaQueryListEvent): void => {
    this.zone.run(() => this.reducedMotion.set(event.matches));
  };

  private readonly onPointerChange = (event: MediaQueryListEvent): void => {
    this.zone.run(() => this.isCoarsePointer.set(event.matches));
  };

  constructor() {
    effect(() => {
      const body = this.document?.body;
      if (!body) return;
      if (this.isEnabled()) this.renderer.addClass(body, 'velji-trolley-cursor');
      else this.renderer.removeClass(body, 'velji-trolley-cursor');
    });
  }

  ngOnInit(): void {
    this.prefersReducedMotion?.addEventListener?.('change', this.onMotionChange);
    this.coarsePointer?.addEventListener?.('change', this.onPointerChange);
    this.zone.runOutsideAngular(() => {
      this.removeListeners.push(this.renderer.listen('document', 'mousemove', (event: MouseEvent) => {
        this.pointerX = event.clientX;
        this.pointerY = event.clientY;
        if (this.animationFrame || !this.isEnabled()) return;
        this.animationFrame = window.requestAnimationFrame(() => {
          this.animationFrame = 0;
          this.renderer.setStyle(this.cursorElement.nativeElement, 'left', `${this.pointerX}px`);
          this.renderer.setStyle(this.cursorElement.nativeElement, 'top', `${this.pointerY}px`);
        });
      }));
      this.removeListeners.push(this.renderer.listen('document', 'mousedown', () => this.setHovering(true)));
      this.removeListeners.push(this.renderer.listen('document', 'mouseup', () => this.setHovering(false)));
      this.removeListeners.push(this.renderer.listen('document', 'mouseover', (event: MouseEvent) => {
        const target = event.target instanceof Element ? event.target : null;
        this.setHovering(Boolean(target?.closest('button, a, input, textarea, select, .product-card, .add-to-cart')));
      }));
    });
  }

  ngOnDestroy(): void {
    this.prefersReducedMotion?.removeEventListener?.('change', this.onMotionChange);
    this.coarsePointer?.removeEventListener?.('change', this.onPointerChange);
    this.removeListeners.forEach((remove) => remove());
    if (this.animationFrame) window.cancelAnimationFrame(this.animationFrame);
    this.renderer.removeClass(document.body, 'velji-trolley-cursor');
  }

  private setHovering(hovering: boolean): void {
    if (hovering) this.renderer.addClass(this.cursorElement.nativeElement, 'is-hovering');
    else this.renderer.removeClass(this.cursorElement.nativeElement, 'is-hovering');
  }
}
