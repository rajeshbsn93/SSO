/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { EscortRegistrationSigninComponent } from './escort-registration-signin.component';

describe('EscortRegistrationSigninComponent', () => {
  let component: EscortRegistrationSigninComponent;
  let fixture: ComponentFixture<EscortRegistrationSigninComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EscortRegistrationSigninComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EscortRegistrationSigninComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
