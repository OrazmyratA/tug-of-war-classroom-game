import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { App } from './app';
import { GameBoard } from './components/game-board/game-board';
import { SettingsModal } from './components/settings-modal/settings-modal';
import { GifPlayer } from './components/gif-player/gif-player';
import { ScoreBoard } from './components/score-board/score-board';
import { TimerDisplay } from './components/timer-display/timer-display';
import { ControlButtons } from './components/control-buttons/control-buttons';
import { ClickZone } from './components/click-zone/click-zone';
import { ClickZoneHandler } from './directives/click-zone-handler';
import { FormsModule } from '@angular/forms';
import { GameStateService } from './services/game-state';

@NgModule({
  declarations: [
    App,
    GameBoard,
    SettingsModal,
    GifPlayer,
    ScoreBoard,
    TimerDisplay,
    ControlButtons,
    ClickZone,
    ClickZoneHandler
  ],
  imports: [
    BrowserModule,
    FormsModule
  ],
  providers: [
    GameStateService,
  ],
  bootstrap: [App]
})
export class AppModule { }
