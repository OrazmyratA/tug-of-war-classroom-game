import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-click-zone',
  templateUrl: './click-zone.html',
  styleUrl: './click-zone.scss',
  standalone: false
})
export class ClickZone implements OnInit {
  @Input() side: 'left' | 'right' = 'left';
  @Input() teamName: string = '';
  @Input() clickCount: number = 0;
  @Input() disabled: boolean = false;
  @Input() aboutToWin: boolean = false;
  @Output() zoneClicked = new EventEmitter<void>();

  constructor() {}

  ngOnInit(): void {}

  onZoneClick(): void {
    if (!this.disabled) {
      this.zoneClicked.emit();
    }
  }
}