import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QrConsumption } from './qr-consumption';

describe('QrConsumption', () => {
  let component: QrConsumption;
  let fixture: ComponentFixture<QrConsumption>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QrConsumption],
    }).compileComponents();

    fixture = TestBed.createComponent(QrConsumption);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
