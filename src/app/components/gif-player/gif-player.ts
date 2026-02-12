import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { GameStateService } from '../../services/game-state';
import { Subscription } from 'rxjs';

type GifType = 'playing' | 'leftWin' | 'rightWin';

@Component({
  selector: 'app-gif-player',
  templateUrl: './gif-player.html',
  styleUrl: './gif-player.scss',
  standalone: false
})
export class GifPlayer implements OnInit, OnDestroy {
  @ViewChild('gifElement') gifElement!: ElementRef<HTMLImageElement>;
  
  gifPosition: number = 10;
  gifWidth: number = 80;
  currentGif: GifType = 'playing';
  isPaused: boolean = false;
  isWinner: boolean = false;
  showPosition: boolean = true;
  showAboutToWin: boolean = false;
  
  // ✅ MAIN GIF SOURCE
  gifSrc: string = '/gifs/playing.gif';
  
  private stateSubscription: Subscription | null = null;
  private loopInterval: any = null;
  private preloadImages: HTMLImageElement[] = [];

  constructor(private gameService: GameStateService) {
    // ✅ PRELOAD THE GIF and keep it in memory
    this.preloadGif();
  }

  ngOnInit(): void {
    // Subscribe to state changes
    this.stateSubscription = this.gameService.state$.subscribe(state => {
      this.updateGifState(state);
    });
    
    // ✅ START FORCE LOOP
    this.startForceLoop();
  }

  private preloadGif(): void {
    // Preload multiple instances of the GIF
    for (let i = 0; i < 3; i++) {
      const img = new Image();
      img.src = '/gifs/playing.gif';
      this.preloadImages.push(img);
    }
    console.log('✅ GIF preloaded');
  }

  private updateGifState(state: any): void {
    this.gifPosition = state.gifPosition;
    this.gifWidth = 80;
    
    // Only change if different
    if (this.currentGif !== state.currentGif) {
      this.currentGif = state.currentGif as GifType;
      
      // Update source based on current GIF
      if (this.currentGif === 'playing') {
        this.gifSrc = '/gifs/playing.gif';
      } else if (this.currentGif === 'leftWin') {
        this.gifSrc = '/gifs/left-win.gif';
      } else if (this.currentGif === 'rightWin') {
        this.gifSrc = '/gifs/right-win.gif';
      }
    }
    
    this.isPaused = state.status === 'paused';
    this.isWinner = state.status === 'leftWin' || state.status === 'rightWin' || state.status === 'draw';
    this.showAboutToWin = state.leftTeam?.isAboutToWin || state.rightTeam?.isAboutToWin || false;
  }

  // ✅ FORCE GIF LOOP - NEW IMPROVED VERSION
  private startForceLoop(): void {
    // Clear any existing interval
    if (this.loopInterval) {
      clearInterval(this.loopInterval);
    }
    
    // Force reload the GIF every 1.8 seconds
    this.loopInterval = setInterval(() => {
      if (this.currentGif === 'playing' && !this.isPaused && this.gifElement) {
        try {
          const img = this.gifElement.nativeElement;
          
          // Save current scroll position
          const scrollPos = window.scrollY;
          
          // Force reload by resetting src
          const currentSrc = img.src;
          img.src = '';
          
          setTimeout(() => {
            // Restore src with cache buster
            img.src = '/gifs/playing.gif?t=' + new Date().getTime();
            
            // Restore scroll position
            window.scrollTo(0, scrollPos);
          }, 10);
          
          console.log('🔄 GIF loop forced at', new Date().getTime());
        } catch (e) {
          console.error('GIF loop error:', e);
        }
      }
    }, 1800);
  }

  // ✅ HANDLE GIF ERROR
  onGifError(): void {
    console.error('❌ GIF failed to load, retrying...');
    setTimeout(() => {
      if (this.currentGif === 'playing') {
        this.gifSrc = '/gifs/playing.gif?t=' + new Date().getTime();
      }
    }, 100);
  }

  // ✅ KEEP HELPER METHODS
  getGifAlt(): string {
    const altMap: Record<GifType, string> = {
      'playing': 'Kids playing tug of war',
      'leftWin': 'Left team victory celebration',
      'rightWin': 'Right team victory celebration'
    };
    return altMap[this.currentGif] || altMap.playing;
  }

  ngOnDestroy(): void {
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
    if (this.loopInterval) {
      clearInterval(this.loopInterval);
    }
    // Clear preloaded images
    this.preloadImages = [];
  }
}