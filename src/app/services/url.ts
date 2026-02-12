import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class Url {
  getBaseUrl(): string {
    // Check if we're in production (Netlify) or development
    return window.location.origin;
  }

  getVideoPath(): string {
    return `${this.getBaseUrl()}/videos/playing.mp4`;
  }

  getGifPath(gifName: string): string {
    return `${this.getBaseUrl()}/gifs/${gifName}`;
  }
}