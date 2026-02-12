import { Component, OnInit } from '@angular/core';
import { GameStateService } from '../../services/game-state';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-game-board',
  templateUrl: './game-board.html',
  styleUrl: './game-board.scss',
  standalone: false
})
export class GameBoard implements OnInit {
 leftTeamName: string = '';
  rightTeamName: string = '';
  leftTeamAboutToWin: boolean = false;
  rightTeamAboutToWin: boolean = false;
  leftClicks: number = 0;
  rightClicks: number = 0;
  showWinner: boolean = false;
  winnerTeam: string = '';
  isClickable: boolean = false;
  
  private stateSubscription: Subscription | null = null;

  constructor(private gameService: GameStateService) {}

  ngOnInit(): void {
    // Subscribe to state changes
    this.stateSubscription = this.gameService.state$.subscribe(state => {
      this.updateGameState(state);
    });
  }

  onLeftClick(): void {
    console.log('Left zone clicked');
    this.gameService.clickLeft();
  }

  onRightClick(): void {
    console.log('Right zone clicked');
    this.gameService.clickRight();
  }

  private updateGameState(state: any): void {
    this.leftTeamName = state.settings.leftTeamName;
    this.rightTeamName = state.settings.rightTeamName;
    this.leftTeamAboutToWin = state.leftTeam.isAboutToWin;
    this.rightTeamAboutToWin = state.rightTeam.isAboutToWin;
    this.leftClicks = state.leftTeam.clicks;
    this.rightClicks = state.rightTeam.clicks;
    this.isClickable = state.status === 'running';
    
    this.showWinner = state.status === 'leftWin' || state.status === 'rightWin';
    if (this.showWinner) {
      this.winnerTeam = state.status === 'leftWin' ? this.leftTeamName : this.rightTeamName;
    }
    
    console.log('GameBoard state updated:', {
      leftClicks: this.leftClicks,
      rightClicks: this.rightClicks,
      status: state.status
    });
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