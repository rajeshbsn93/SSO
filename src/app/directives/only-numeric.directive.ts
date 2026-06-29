import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

@Directive({
  selector: '[appOnlyNumeric]',
  providers: [{ provide: NG_VALIDATORS, useExisting: OnlyNumericDirective, multi: true }]
})
export class OnlyNumericDirective implements Validator{

  @Input('NumberOnly') DecimalValue: string = '';

  // Allow decimal numbers and negative values
  regxVal = /^[0-9]+([0-9]*)$/;
  private regex: RegExp = new RegExp(this.regxVal);
  // Allow key codes for special events. Reflect :
  // Backspace, tab, end, home
  private specialKeys: Array<string> = [
    'Backspace',
    'Tab',
    'End',
    'Home',
    'ArrowLeft',
    'ArrowRight',
    'Delete',
  ];

  constructor(private el: ElementRef) { }
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    // Allow Backspace, tab, end, and home keys
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    if (
      this.DecimalValue != undefined &&
      this.DecimalValue != ''
    ) {
      this.regex = new RegExp(/^-?[.0-9]+(\.[0-9]*){0,1}$/g);
    }
    let current: string = this.el.nativeElement.value;
    let next: string = current.concat(event.key);

    if (this.DecimalValue == '-1' && next.startsWith('.')) {
      if (next.replace('.', '').length > 1) {
        event.preventDefault();
      }
    } else if (this.DecimalValue == '-1' && next.indexOf('.') > 0) {
      if (next.substring(next.indexOf('.') + 1, next.length).length > 1) {
        event.preventDefault();
      }
    }
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
    if (
      next.indexOf('.') != -1 &&
      next.substring(next.indexOf('.') + 1, next.length).length > 2
    ) {
      event.preventDefault();
    }
    if (
      this.DecimalValue != undefined &&
      this.DecimalValue != '' &&
      parseInt(this.DecimalValue) != 0 &&
      next.split('.')[parseInt(this.DecimalValue)] &&
      next.split('.')[parseInt(this.DecimalValue)].length > 2
    ) {
      event.preventDefault();
    }
  }

  validate(control: AbstractControl): ValidationErrors | null {
    if (this.DecimalValue == '') {
      const isValid = this.regxVal.test(control.value);
      return !isValid ? { invalidInput: true } : null;
    }
    else if (this.DecimalValue == 'NR' && control.value?.length > 0) {
      const isValid = this.regxVal.test(control.value);
      return !isValid ? { invalidInput: true } : null;
    }
    return null;
  }

}
