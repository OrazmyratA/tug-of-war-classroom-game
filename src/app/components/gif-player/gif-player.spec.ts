import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GifPlayer } from './gif-player';

describe('GifPlayer', () => {
  let component: GifPlayer;
  let fixture: ComponentFixture<GifPlayer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GifPlayer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GifPlayer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
