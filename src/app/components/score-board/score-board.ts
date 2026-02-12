import { Component, OnInit } from '@angular/core';
import { GameStateService } from '../../services/game-state';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-score-board',
  templateUrl: './score-board.html',
  styleUrl: './score-board.scss',
  standalone: false
})
export class ScoreBoard implements OnInit {
leftTeamName: string = '';
  rightTeamName: string = '';
  leftClicks: number = 0;
  rightClicks: number = 0;
  leftAboutToWin: boolean = false;
  rightAboutToWin: boolean = false;
  winClickCount: number = 0;
  showClickProgress: boolean = false;
  leftProgress: number = 0;
  rightProgress: number = 0;
  
  private stateSubscription: Subscription | null = null;

  constructor(private gameService: GameStateService) {}

  ngOnInit(): void {
    // Subscribe to state changes
    this.stateSubscription = this.gameService.state$.subscribe(state => {
      this.updateScoreBoard(state);
    });
  }

  private updateScoreBoard(state: any): void {
    console.log('ScoreBoard updating with state:', state);
    
    this.leftTeamName = state.settings.leftTeamName;
    this.rightTeamName = state.settings.rightTeamName;
    this.leftClicks = state.leftTeam.clicks;
    this.rightClicks = state.rightTeam.clicks;
    this.leftAboutToWin = state.leftTeam.isAboutToWin;
    this.rightAboutToWin = state.rightTeam.isAboutToWin;
    
    // Progress for click-based win condition
    this.showClickProgress = state.settings.winByClickCount;
    this.winClickCount = state.settings.winClickCount;
    this.leftProgress = (this.leftClicks / this.winClickCount) * 100;
    this.rightProgress = (this.rightClicks / this.winClickCount) * 100;
    
    // Clamp progress at 100%
    this.leftProgress = Math.min(this.leftProgress, 100);
    this.rightProgress = Math.min(this.rightProgress, 100);
  }

  ngOnDestroy(): void {
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
  }
}