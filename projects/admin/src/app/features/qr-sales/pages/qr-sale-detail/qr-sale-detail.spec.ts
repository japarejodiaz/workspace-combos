import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QrSaleDetail } from './qr-sale-detail';

describe('QrSaleDetail', () => {
  let component: QrSaleDetail;
  let fixture: ComponentFixture<QrSaleDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QrSaleDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(QrSaleDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
