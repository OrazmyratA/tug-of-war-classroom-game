import { Component, OnDestroy, OnInit } from '@angular/core';
import { GameStateService } from './services/game-state';
import { GameState } from './models/game-state';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  standalone: false,
})
export class App implements OnInit, OnDestroy {
  gameState: GameState | null = null;
  private stateSubscription: Subscription | null = null;

  constructor(private gameService: GameStateService) {}

  ngOnInit(): void {
    // Subscribe to state changes
    this.stateSubscription = this.gameService.state$.subscribe(state => {
      this.gameState = state;
      console.log('App State:', state.status); // Debug log
    });
  }

  openSettings(): void {
    this.gameService.openSettings();
  }

  // NEW METHOD: Start or Resume Game
  startOrResumeGame(): void {
    console.log('Start/Resume clicked, state:', this.gameState?.status);
    
    if (this.gameState?.status === 'ready') {
      this.gameService.startGame();
    } else if (this.gameState?.status === 'paused') {
      this.gameService.resumeGame();
    }
  }

  // NEW METHOD: Pause Game
  pauseGame(): void {
    if (this.gameState?.status === 'running') {
      this.gameService.pauseGame();
    }
  }

  // ... your existing testMovement() and hardReset() methods ...

  ngOnDestroy(): void {
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
  }

  testMovement(): void {
  console.log('=== 🧪 MOVEMENT TEST ===');
  const state = this.gameService.getState();
  
  const rightEdge = 100 - state.gifWidth;
  const distanceToLeft = state.gifPosition;
  const distanceToRight = rightEdge - state.gifPosition;
  
  console.log('Initial state:');
  console.log('  GIF position:', state.gifPosition, '% (left edge of GIF)');
  console.log('  GIF width:', state.gifWidth, '%');
  console.log('  GIF covers:', state.gifPosition, 'to', state.gifPosition + state.gifWidth, '%');
  console.log('  Screen: 0% to 100%');
  console.log('  Center should be at:', (100 - state.gifWidth) / 2, '%');
  console.log('  Left edge win at: 0%');
  console.log('  Right edge win at:', rightEdge, '%');
  console.log('  Distance to left edge:', distanceToLeft, '%');
  console.log('  Distance to right edge:', distanceToRight, '%');
  console.log('  Movement per click:', state.settings.movementPixels, 'pixels');
  console.log('  Movement percentage:', this.calculateMovement(), '%');
  
  // Calculate clicks needed to win
  const clicksToLeft = Math.ceil(distanceToLeft / this.calculateMovement());
  const clicksToRight = Math.ceil(distanceToRight / this.calculateMovement());
  
  console.log('  Clicks needed for LEFT team to win:', clicksToLeft);
  console.log('  Clicks needed for RIGHT team to win:', clicksToRight);
}

private calculateMovement(): number {
  const state = this.gameService.getState();
  const screenWidth = 1200;
  return (state.settings.movementPixels / screenWidth) * 100;
}

// In app.component.ts
hardReset(): void {
  console.log('🔄 HARD RESET');
  localStorage.removeItem('tagOfWarSettings');
  this.gameService.resetGame();
  location.reload(); // Reload page to start fresh
}

// Add this method to your existing App class
resetGame(): void {
  console.log('Reset game from app component');
  this.gameService.resetGame();
}
}

