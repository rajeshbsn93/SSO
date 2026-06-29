import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

@Directive({
  selector: '[appAlphanumericSpecial]',
 // providers: [{ provide: NG_VALIDATORS, useExisting: AlphanumericSpecialDirective, multi: true }]
})
export class AlphanumericSpecialDirective {
  @Input('alphaNumericWithSplChar') alphaNumericWithSplChar: string = '';
  constructor(private _el: ElementRef) { }
  regxVal = /^([a-zA-Z0-9,'!@#\$%\^\&*\)\(+=._-])+[A-Za-z0-9 ]*$/;
  private regex: RegExp = new RegExp(
    this.regxVal
  );
  private specialKeys: Array<string> = [
    'Backspace',
    'Tab',
    'End',
    'Home',
    'ArrowLeft',
    'ArrowRight',
    'Delete',
  ];

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    // Allow Backspace, tab, end, and home keys
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }

    let current: string = this._el.nativeElement.value;
    let next: string = current.concat(event.key);

    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }

    this._el.nativeElement.value =
      this._el.nativeElement.value.charAt(0) +
      this._el.nativeElement.value.slice(1);
  }

  
  // validate(control: AbstractControl): ValidationErrors | null {
  //   const isValid = this.regxVal.test(control.value);
  //   return !isValid ? { invalidInput: true } : null;
  // }


}
