import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QrSalesList } from './qr-sales-list';

describe('QrSalesList', () => {
  let component: QrSalesList;
  let fixture: ComponentFixture<QrSalesList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QrSalesList],
    }).compileComponents();

    fixture = TestBed.createComponent(QrSalesList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
