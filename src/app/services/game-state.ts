import { Injectable } from '@angular/core';
import { GameState, GameStatus, GifType } from '../models/game-state';
import { GameSettings } from '../models/game-settings';
import { Team } from '../models/team';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GameStateService {
  private state: GameState;
  private stateSubject: BehaviorSubject<GameState>;
  public state$: Observable<GameState>;
  
  private timerInterval: any = null;
  private victorySound: HTMLAudioElement;

  constructor() {
    // Initialize audio
    this.victorySound = new Audio('/sounds/victory.mp3');
    this.victorySound.load();
    
    // Initialize state
    this.state = this.initializeDefaultState();
    this.stateSubject = new BehaviorSubject<GameState>(this.state);
    this.state$ = this.stateSubject.asObservable();
    
    // Load saved settings
    this.loadSettings();
  }

private initializeDefaultState(): GameState {
  const defaultSettings: GameSettings = {
    movementPixels: 5,
    leftTeamName: 'Blue Tigers',
    rightTeamName: 'Red Panthers',
    enableTimer: false, // Make sure default is FALSE
    timerMinutes: 3,
    winByClickCount: false,
    winClickCount: 20
  };
  
  const gifWidth = 80;
  const centeredPosition = (100 - gifWidth) / 2;
  
  return {
    status: 'ready',
    currentGif: 'playing',
    gifPosition: centeredPosition,
    gifWidth: gifWidth,
    leftTeam: {
      name: defaultSettings.leftTeamName,
      clicks: 0,
      color: '#2196F3',
      isAboutToWin: false
    },
    rightTeam: {
      name: defaultSettings.rightTeamName,
      clicks: 0,
      color: '#F44336',
      isAboutToWin: false
    },
    settings: defaultSettings,
    timerRemaining: 0, // Start with 0, not defaultSettings.timerMinutes * 60
    showSettings: false
  };
}

  getState(): GameState {
    return this.state;
  }
private updateState(updates: Partial<GameState>): void {
  console.log('📦 updateState called with:', Object.keys(updates));
  if (updates.timerRemaining !== undefined) {
    console.log('  - timerRemaining:', updates.timerRemaining);
  }
  
  this.state = { ...this.state, ...updates };
  this.stateSubject.next(this.state);
  
  console.log('📦 State emitted, timer is now:', this.state.timerRemaining);
  this.saveState();
}

  // Add this new method to save AND start game
// In game-state.service.ts
updateSettings(newSettings: GameSettings): void {
  const centeredPosition = (100 - this.state.gifWidth) / 2;
  
  // IMPORTANT: timerRemaining should ONLY be set if timer is enabled
  const timerValue = newSettings.enableTimer 
    ? newSettings.timerMinutes * 60 
    : 0;
  
  const updatedState = {
    settings: newSettings,
    leftTeam: { ...this.state.leftTeam, name: newSettings.leftTeamName },
    rightTeam: { ...this.state.rightTeam, name: newSettings.rightTeamName },
    timerRemaining: timerValue, // This will be 0 if timer is disabled
    gifPosition: centeredPosition,
    status: 'ready' as const,
    currentGif: 'playing' as const
  };
  
  this.updateState(updatedState);
  localStorage.setItem('tagOfWarSettings', JSON.stringify(newSettings));
  
  console.log('⚙️ Settings updated:', {
    enableTimer: newSettings.enableTimer,
    timerMinutes: newSettings.timerMinutes,
    timerRemaining: timerValue,
    timerEnabled: newSettings.enableTimer
  });
}

  clickLeft(): void {
    console.log('🚀 clickLeft() called');
    console.log('  Before: position=', this.state.gifPosition, 
                'left clicks=', this.state.leftTeam.clicks);
    
    if (this.state.status !== 'running') {
      console.log('  ❌ Game not running, status:', this.state.status);
      return;
    }

    const movement = this.getMovementPercentage();
    const newPosition = this.state.gifPosition - movement;
    const updatedGifPosition = Math.max(0, newPosition);
    
    console.log('  Movement:', movement, '%');
    console.log('  New position:', updatedGifPosition);
    console.log('  Left edge: 0%, Right edge:', 100 - this.state.gifWidth, '%');
    
    this.updateState({
      gifPosition: updatedGifPosition,
      leftTeam: {
        ...this.state.leftTeam,
        clicks: this.state.leftTeam.clicks + 1,
        isAboutToWin: false
      },
      rightTeam: {
        ...this.state.rightTeam,
        isAboutToWin: false
      }
    });

    this.checkWinConditions();
    this.checkAboutToWin();
  }

  clickRight(): void {
    console.log('🚀 clickRight() called');
    console.log('  Before: position=', this.state.gifPosition,
                'right clicks=', this.state.rightTeam.clicks);
    
    if (this.state.status !== 'running') {
      console.log('  ❌ Game not running, status:', this.state.status);
      return;
    }

    const movement = this.getMovementPercentage();
    const newPosition = this.state.gifPosition + movement;
    const maxPosition = 100 - this.state.gifWidth;
    const updatedGifPosition = Math.min(maxPosition, newPosition);
    
    console.log('  Movement:', movement, '%');
    console.log('  New position:', updatedGifPosition);
    console.log('  Max allowed:', maxPosition, '%');
    console.log('  Left edge: 0%, Right edge:', maxPosition, '%');
    
    this.updateState({
      gifPosition: updatedGifPosition,
      rightTeam: {
        ...this.state.rightTeam,
        clicks: this.state.rightTeam.clicks + 1,
        isAboutToWin: false
      },
      leftTeam: {
        ...this.state.leftTeam,
        isAboutToWin: false
      }
    });

    this.checkWinConditions();
    this.checkAboutToWin();
  }

startGame(): void {
  const centeredPosition = (100 - this.state.gifWidth) / 2;
  
  // ONLY set timerRemaining if timer is enabled in settings!
  const timerValue = this.state.settings.enableTimer 
    ? this.state.settings.timerMinutes * 60 
    : 0;
  
  this.updateState({ 
    status: 'running',
    gifPosition: centeredPosition,
    leftTeam: { 
      ...this.state.leftTeam, 
      clicks: 0,
      isAboutToWin: false 
    },
    rightTeam: { 
      ...this.state.rightTeam, 
      clicks: 0,
      isAboutToWin: false 
    },
    timerRemaining: timerValue // This will be 0 if timer is disabled
  });
  
  // Only start timer if it's enabled
  if (this.state.settings.enableTimer) {
    this.startTimer();
  }
}

  pauseGame(): void {
    if (this.state.status === 'running') {
      this.updateState({ status: 'paused' });
      this.stopTimer();
    }
  }

  resumeGame(): void {
    if (this.state.status === 'paused') {
      this.updateState({ status: 'running' });
      this.startTimer();
    }
  }

  openSettings(): void {
    // Just show settings, don't change game status
    this.updateState({ showSettings: true });
  }

  closeSettings(): void {
    this.updateState({ showSettings: false });
  }

  getStatus(): GameStatus {
    return this.state.status;
  }

  getGifPosition(): number {
    return this.state.gifPosition;
  }

  getTeams() {
    return {
      left: { ...this.state.leftTeam },
      right: { ...this.state.rightTeam }
    };
  }

  getSettings(): GameSettings {
    return { ...this.state.settings };
  }

  private getMovementPercentage(): number {
    const screenWidth = 1200;
    return (this.state.settings.movementPixels / screenWidth) * 100;
  }

  private checkWinConditions(): void {
    const rightEdgePosition = 100 - this.state.gifWidth;
    
    console.log('Checking win: Position=', this.state.gifPosition, 
                'Left edge=0, Right edge=', rightEdgePosition,
                'GIF width=', this.state.gifWidth);

    // LEFT TEAM wins when GIF reaches left edge
    if (this.state.gifPosition <= 0) {
      console.log('🎉 LEFT TEAM WINS! GIF reached left edge');
      this.declareWinner('left');
      return;
    }

    // RIGHT TEAM wins when GIF reaches right edge
    if (this.state.gifPosition >= rightEdgePosition) {
      console.log('🎉 RIGHT TEAM WINS! GIF reached right edge');
      this.declareWinner('right');
      return;
    }

    // Win by click count
    if (this.state.settings.winByClickCount) {
      if (this.state.leftTeam.clicks >= this.state.settings.winClickCount) {
        console.log('🎉 LEFT TEAM WINS by click count!');
        this.declareWinner('left');
        return;
      }
      if (this.state.rightTeam.clicks >= this.state.settings.winClickCount) {
        console.log('🎉 RIGHT TEAM WINS by click count!');
        this.declareWinner('right');
        return;
      }
    }
    
    console.log('No win yet. Continue playing...');
  }

  private checkAboutToWin(): void {
    if (this.state.status !== 'running') return;

    const edgeThreshold = 5;
    const rightEdgePosition = 100 - this.state.gifWidth;
    
    console.log('About to win check: Position=', this.state.gifPosition,
                'Left threshold=', edgeThreshold,
                'Right threshold=', rightEdgePosition - edgeThreshold);

    // Left team about to win (GIF near left edge)
    if (this.state.gifPosition <= edgeThreshold) {
      console.log('⚠️ Left team about to win!');
      this.updateState({
        leftTeam: { ...this.state.leftTeam, isAboutToWin: true },
        rightTeam: { ...this.state.rightTeam, isAboutToWin: false }
      });
      return;
    }

    // Right team about to win (GIF near right edge)
    if (this.state.gifPosition >= (rightEdgePosition - edgeThreshold)) {
      console.log('⚠️ Right team about to win!');
      this.updateState({
        leftTeam: { ...this.state.leftTeam, isAboutToWin: false },
        rightTeam: { ...this.state.rightTeam, isAboutToWin: true }
      });
      return;
    }

    // Check for click count win
    if (this.state.settings.winByClickCount) {
      const leftClicksNeeded = this.state.settings.winClickCount - this.state.leftTeam.clicks;
      const rightClicksNeeded = this.state.settings.winClickCount - this.state.rightTeam.clicks;

      if (leftClicksNeeded === 1) {
        console.log('⚠️ Left team about to win by clicks!');
        this.updateState({
          leftTeam: { ...this.state.leftTeam, isAboutToWin: true },
          rightTeam: { ...this.state.rightTeam, isAboutToWin: false }
        });
        return;
      }

      if (rightClicksNeeded === 1) {
        console.log('⚠️ Right team about to win by clicks!');
        this.updateState({
          leftTeam: { ...this.state.leftTeam, isAboutToWin: false },
          rightTeam: { ...this.state.rightTeam, isAboutToWin: true }
        });
        return;
      }
    }

    // Reset if no one is about to win
    this.updateState({
      leftTeam: { ...this.state.leftTeam, isAboutToWin: false },
      rightTeam: { ...this.state.rightTeam, isAboutToWin: false }
    });
  }

  // ADD THIS NEW METHOD
private declareDraw(): void {
  this.stopTimer();
  
  const newState: Partial<GameState> = {
    status: 'draw', // This is now a valid GameStatus
    currentGif: 'playing',
    leftTeam: { 
      ...this.state.leftTeam, 
      isAboutToWin: false 
    },
    rightTeam: { 
      ...this.state.rightTeam, 
      isAboutToWin: false 
    }
  };
  
  this.updateState(newState);

  // Play victory sound for draw (optional)
  this.victorySound.currentTime = 0;
  this.victorySound.play().catch(e => console.log('Audio play failed:', e));

  console.log('🤝 GAME ENDED IN A DRAW!');
}

private declareWinner(winner: 'left' | 'right'): void {
  this.stopTimer();
  
  const newState: Partial<GameState> = {
    status: winner === 'left' ? 'leftWin' : 'rightWin',
    currentGif: winner === 'left' ? 'leftWin' : 'rightWin',
    leftTeam: { 
      ...this.state.leftTeam, 
      isAboutToWin: false 
    },
    rightTeam: { 
      ...this.state.rightTeam, 
      isAboutToWin: false 
    }
  };
  
  this.updateState(newState);

  // Play victory sound
  this.victorySound.currentTime = 0;
  this.victorySound.play().catch(e => console.log('Audio play failed:', e));

  console.log(`${winner.toUpperCase()} TEAM WINS!`);
}

  // Timer methods
// In game-state.service.ts - Update startTimer with extensive logging

startTimer(): void {
  if (!this.state.settings.enableTimer) {
    console.log('⏰ Timer: Not enabled');
    return;
  }
  
  this.stopTimer();
  
  console.log('⏰ Timer: STARTED with value:', this.state.timerRemaining);
  
  this.timerInterval = setInterval(() => {
    // Log every second to see if this is firing
    console.log('⏰ Timer: Interval fired at', new Date().toLocaleTimeString());
    
    const currentState = this.getState();
    console.log('⏰ Timer: Current state - status:', currentState.status, 
                'timer:', currentState.timerRemaining);
    
    if (currentState.status === 'running' && currentState.timerRemaining > 0) {
      
      const newTimerValue = currentState.timerRemaining - 1;
      console.log('⏰ Timer: Decrementing from', currentState.timerRemaining, 
                  'to', newTimerValue);
      
      // Update state
      this.updateState({
        timerRemaining: newTimerValue
      });
      
      console.log('⏰ Timer: State updated to', newTimerValue);
      
      if (newTimerValue <= 0) {
        console.log('⏰ Timer: REACHED ZERO!');
        this.onTimerEnd();
      }
    } else {
      console.log('⏰ Timer: Not decrementing - status:', currentState.status, 
                  'timer:', currentState.timerRemaining);
    }
  }, 1000);
}

  stopTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

private onTimerEnd(): void {
  this.stopTimer();
  
  // Determine winner by click count
  if (this.state.leftTeam.clicks > this.state.rightTeam.clicks) {
    this.declareWinner('left');
  } else if (this.state.rightTeam.clicks > this.state.leftTeam.clicks) {
    this.declareWinner('right');
  } else {
    // It's a draw
    this.declareDraw();
  }
}

resetGame(): void {
  this.stopTimer();
  
  const centeredPosition = (100 - this.state.gifWidth) / 2;
  
  // ONLY reset timer if it's enabled in settings!
  const timerValue = this.state.settings.enableTimer 
    ? this.state.settings.timerMinutes * 60 
    : 0;
  
  this.updateState({
    status: 'ready',
    currentGif: 'playing',
    gifPosition: centeredPosition,
    leftTeam: { 
      ...this.state.leftTeam, 
      clicks: 0,
      isAboutToWin: false 
    },
    rightTeam: { 
      ...this.state.rightTeam, 
      clicks: 0,
      isAboutToWin: false 
    },
    timerRemaining: timerValue
  });
}

  // Persistence methods
  private loadSettings(): void {
    const saved = localStorage.getItem('tagOfWarSettings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        this.updateSettings(settings);
      } catch (e) {
        console.error('Failed to load settings:', e);
      }
    }
  }

  private saveState(): void {
    localStorage.setItem('tagOfWarSettings', JSON.stringify(this.state.settings));
  }

  // In game-state.service.ts - ADD these two methods

/**
 * Method 1: JUST save settings, don't start game
 * Use this when closing settings without starting
 */
saveSettingsOnly(newSettings: GameSettings): void {
  console.log('⚙️ Saving settings only (no game start)');
  this.updateSettings(newSettings);
  this.closeSettings();
}

}