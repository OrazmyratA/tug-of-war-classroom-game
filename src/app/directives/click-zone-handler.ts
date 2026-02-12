import { Directive, HostListener, Input, Output, EventEmitter } from '@angular/core';

@Directive({
  selector: '[appClickZoneHandler]',
  standalone: false
})
export class ClickZoneHandler {
  @Input() disabled: boolean = false;
  @Input() cooldown: number = 0; // Not used in current version, but available for future
  @Output() zoneClick = new EventEmitter<void>();

  private lastClickTime: number = 0;

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    if (this.disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    // Check cooldown (for future use)
    const now = Date.now();
    if (now - this.lastClickTime < (this.cooldown * 1000)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    this.lastClickTime = now;
    this.zoneClick.emit();
  }

  @HostListener('mousedown')
  onMouseDown(): void {
    if (!this.disabled) {
      // Add visual feedback on click
      const element = document.activeElement as HTMLElement;
      if (element) {
        element.style.transform = 'scale(0.95)';
      }
    }
  }

  @HostListener('mouseup')
  @HostListener('mouseleave')
  onMouseUp(): void {
    const element = document.activeElement as HTMLElement;
    if (element) {
      element.style.transform = '';
    }
  }
}