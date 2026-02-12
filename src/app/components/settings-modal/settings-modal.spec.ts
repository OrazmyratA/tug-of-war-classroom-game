import { Component, OnInit, OnDestroy } from '@angular/core';
import { GameStateService } from '../../services/game-state';
import { GameSettings } from '../../models/game-settings';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-settings-modal',
  templateUrl: './settings-modal.html',
  styleUrl: './settings-modal.scss',
  standalone: false
})
export class SettingsModal implements OnInit, OnDestroy {
  // Form settings - these are what the user edits
  formSettings: GameSettings;
  timerMinutes: number = 3;
  isVisible: boolean = false;
  
  private stateSubscription: Subscription | null = null;
  private originalSettings: GameSettings;

  constructor(private gameService: GameStateService) {
    // Initialize form with current settings
    const currentSettings = this.gameService.getSettings();
    this.formSettings = this.copySettings(currentSettings);
    this.originalSettings = this.copySettings(currentSettings);
    this.timerMinutes = this.formSettings.timerMinutes || 3;
  }

  ngOnInit(): void {
    // Subscribe ONLY to modal visibility
    this.stateSubscription = this.gameService.state$.subscribe(state => {
      const wasVisible = this.isVisible;
      this.isVisible = state.showSettings;
      
      // Only reset form when modal OPENS, not on every state change
      if (this.isVisible && !wasVisible) {
        console.log('⚙️ Modal opened - loading settings');
        
        // Prevent background scrolling when modal is open
        document.body.style.overflow = 'hidden';
        
        // Load fresh settings from service
        const currentSettings = this.gameService.getSettings();
        this.formSettings = this.copySettings(currentSettings);
        this.timerMinutes = this.formSettings.timerMinutes || 3;
        this.originalSettings = this.copySettings(currentSettings);
        
      } else if (!this.isVisible && wasVisible) {
        // Restore body overflow when modal closes
        document.body.style.overflow = '';
      }
    });
  }

  // Helper to create a fresh copy of settings
  private copySettings(settings: GameSettings): GameSettings {
    return {
      movementPixels: settings.movementPixels,
      leftTeamName: settings.leftTeamName,
      rightTeamName: settings.rightTeamName,
      enableTimer: settings.enableTimer,
      timerMinutes: settings.timerMinutes,
      winByClickCount: settings.winByClickCount,
      winClickCount: settings.winClickCount
    };
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.closeModal();
    }
  }

  closeModal(): void {
    this.gameService.closeSettings();
  }

  onTimerToggle(): void {
    // When timer is ENABLED, set the minutes
    if (this.formSettings.enableTimer) {
      this.formSettings.timerMinutes = this.timerMinutes;
      console.log('⏰ Timer ENABLED with', this.timerMinutes, 'minutes');
    } else {
      // When timer is DISABLED, clear the minutes
      this.formSettings.timerMinutes = 0;
      console.log('⏰ Timer DISABLED');
    }
  }

  onWinConditionToggle(): void {
    if (this.formSettings.winByClickCount) {
      this.formSettings.winClickCount = 15;
      console.log('🏆 Win by clicks ENABLED, target:', this.formSettings.winClickCount);
    }
  }

  resetToDefaults(): void {
    this.formSettings = {
      movementPixels: 10,
      leftTeamName: 'Blue Tigers',
      rightTeamName: 'Red Panthers',
      enableTimer: false,
      timerMinutes: 0,
      winByClickCount: false,
      winClickCount: 15
    };
    this.timerMinutes = 3;
    console.log('🔄 Reset to defaults - timer disabled');
  }

  saveSettings(): void {
    // Sync timer minutes before saving
    if (this.formSettings.enableTimer) {
      this.formSettings.timerMinutes = this.timerMinutes;
    } else {
      this.formSettings.timerMinutes = 0;
    }
    
    console.log('💾 Save button clicked:', {
      enableTimer: this.formSettings.enableTimer,
      timerMinutes: this.formSettings.timerMinutes,
      leftTeam: this.formSettings.leftTeamName,
      rightTeam: this.formSettings.rightTeamName,
      movement: this.formSettings.movementPixels
    });

    // Save settings
    this.gameService.saveSettingsOnly(this.formSettings);
  }

  saveAndStartGame(): void {
    // Sync timer minutes before saving
    if (this.formSettings.enableTimer) {
      this.formSettings.timerMinutes = this.timerMinutes;
    } else {
      this.formSettings.timerMinutes = 0;
    }
    
    console.log('🎮 Save & Start button clicked:', {
      enableTimer: this.formSettings.enableTimer,
      timerMinutes: this.formSettings.timerMinutes
    });

    // Save settings AND start the game
    this.gameService.saveSettingsAndStart(this.formSettings);
  }

  ngOnDestroy(): void {
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
    // Ensure body overflow is restored
    document.body.style.overflow = '';
  }
}