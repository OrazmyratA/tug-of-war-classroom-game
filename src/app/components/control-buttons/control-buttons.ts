import { Component, OnInit } from '@angular/core';
import { GameStateService } from '../../services/game-state';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-control-buttons',
  templateUrl: './control-buttons.html',
  styleUrl:'./control-buttons.scss',
   standalone: false
})
export class ControlButtons implements OnInit {
showStartButton: boolean = false;
  showPauseButton: boolean = false;
  showResumeButton: boolean = false;
  showResetButton: boolean = false;
  isGameRunning: boolean = false;
  
  private stateSubscription: Subscription | null = null;

  constructor(private gameService: GameStateService) {}

  ngOnInit(): void {
    this.stateSubscription = this.gameService.state$.subscribe(state => {
      this.updateButtonStates(state);
    });
  }

  private updateButtonStates(state: any): void {
    this.isGameRunning = state.status === 'running';
    this.showStartButton = state.status === 'ready';
    this.showPauseButton = state.status === 'running';
    this.showResumeButton = state.status === 'paused';
    this.showResetButton = state.status === 'leftWin' || state.status === 'rightWin';
    
    console.log('ControlButtons state:', {
      status: state.status,
      showStart: this.showStartButton,
      showPause: this.showPauseButton
    });
  }

  startGame(): void {
    console.log('Start button clicked');
    this.gameService.startGame();
  }

  pauseGame(): void {
    this.gameService.pauseGame();
  }

  resumeGame(): void {
    this.gameService.resumeGame();
  }

  resetGame(): void {
    this.gameService.resetGame();
  }

  ngOnDestroy(): void {
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
  }
}