import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Favorito } from './favorito';

describe('Favorito', () => {
  let component: Favorito;
  let fixture: ComponentFixture<Favorito>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Favorito],
    }).compileComponents();

    fixture = TestBed.createComponent(Favorito);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
