import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'emailPhoneNoMask'
})
export class EmailAndPhoneNoMaskPipe implements PipeTransform {
  transform(value: string, type: 'phone' | 'email'): string {
    if (!value) return '';

    if (type === 'phone') {
      // Mask all but last 3 digits
      const visibleDigits = 3;
      const maskedSection = value.slice(0, -visibleDigits).replace(/\d/g, 'X');
      const visibleSection = value.slice(-visibleDigits);
      return maskedSection + visibleSection;
    }

    if (type === 'email') {
      // Mask part of the username before @
      const [username, domain] = value.split('@');
      if (!username || !domain) return value;

      const visibleChars = 2;  // show first 2 chars
      const maskedUsername = username.slice(0, visibleChars) + '*'.repeat(Math.max(username.length - visibleChars, 0));
      return maskedUsername + '@' + domain;
    }

    return value;
  }

}
