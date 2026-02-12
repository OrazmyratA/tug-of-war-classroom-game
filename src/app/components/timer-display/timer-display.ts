import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { GameStateService } from '../../services/game-state';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-timer-display',
  templateUrl: './timer-display.html',
  styleUrl: './timer-display.scss',
  standalone: false
})
export class TimerDisplay implements OnInit, OnDestroy {
  minutes: number = 0;
  seconds: number = 0;
  isWarning: boolean = false;
  isCritical: boolean = false;
  isVisible: boolean = false;
  
  private stateSubscription: Subscription | null = null;

  constructor(
    private gameService: GameStateService,
    private cdr: ChangeDetectorRef  // ✅ ADD THIS
  ) {}

  ngOnInit(): void {
    console.log('⏲️ TimerDisplay: INITIALIZED');
    
    this.stateSubscription = this.gameService.state$.subscribe(state => {
      const previousMinutes = this.minutes;
      const previousSeconds = this.seconds;
      
      this.isVisible = state.settings.enableTimer;
      
      if (this.isVisible) {
        this.minutes = Math.floor(state.timerRemaining / 60);
        this.seconds = state.timerRemaining % 60;
        
        // Check if values actually changed
        if (previousMinutes !== this.minutes || previousSeconds !== this.seconds) {
          console.log(`⏲️ TimerDisplay: UPDATING ${previousMinutes}:${previousSeconds} → ${this.minutes}:${this.seconds}`);
          
          // ✅ FORCE Angular to check for changes
          this.cdr.detectChanges();
        }
        
        // Set warning states
        if (state.timerRemaining > 0) {
          this.isWarning = state.timerRemaining <= 60 && state.timerRemaining > 10;
          this.isCritical = state.timerRemaining <= 10;
        } else {
          this.isWarning = false;
          this.isCritical = false;
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
  }
}