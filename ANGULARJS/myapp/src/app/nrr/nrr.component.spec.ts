import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NrrComponent } from './nrr.component';

describe('NrrComponent', () => {
  let component: NrrComponent;
  let fixture: ComponentFixture<NrrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NrrComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NrrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
