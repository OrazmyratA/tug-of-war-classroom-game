import { Component, OnInit, OnDestroy } from '@angular/core';
import { GameStateService } from '../../services/game-state';
import { Url } from '../../services/url';
import { Subscription } from 'rxjs';

type GifType = 'playing' | 'leftWin' | 'rightWin';

@Component({
  selector: 'app-gif-player',
  templateUrl: './gif-player.html',
  styleUrl: './gif-player.scss',
  standalone: false
})
export class GifPlayer implements OnInit, OnDestroy {
  gifPosition: number = 10;
  gifWidth: number = 80;
  currentGif: GifType = 'playing';
  isPaused: boolean = false;
  isWinner: boolean = false;
  showPosition: boolean = true;
  showAboutToWin: boolean = false;
  
  // ✅ Dynamic paths
  videoPath: string = '';
  leftWinPath: string = '';
  rightWinPath: string = '';
  fallbackGifPath: string = '';
  
  private stateSubscription: Subscription | null = null;

  constructor(
    private gameService: GameStateService,
    private urlService: Url
  ) {
    // Initialize paths in constructor
    this.updatePaths();
  }

  ngOnInit(): void {
    this.stateSubscription = this.gameService.state$.subscribe(state => {
      this.updateGifState(state);
    });
    
    // Update paths on init
    this.updatePaths();
  }

  private updatePaths(): void {
    this.videoPath = this.urlService.getVideoPath();
    this.leftWinPath = this.urlService.getGifPath('left-win.gif');
    this.rightWinPath = this.urlService.getGifPath('right-win.gif');
    this.fallbackGifPath = this.urlService.getGifPath('playing.gif');
  }

  private updateGifState(state: any): void {
    this.gifPosition = state.gifPosition;
    this.gifWidth = 80;
    this.currentGif = state.currentGif as GifType;
    this.isPaused = state.status === 'paused';
    this.isWinner = state.status === 'leftWin' || state.status === 'rightWin' || state.status === 'draw';
    this.showAboutToWin = state.leftTeam?.isAboutToWin || state.rightTeam?.isAboutToWin || false;
  }

  // ✅ Force reload video when source changes
  onVideoError(event: any): void {
    console.log('Video error, reloading with timestamp');
    const video = event.target;
    const timestamp = new Date().getTime();
    video.src = `${this.urlService.getVideoPath()}?t=${timestamp}`;
    video.load();
    video.play();
  }

  ngOnDestroy(): void {
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
  }
}