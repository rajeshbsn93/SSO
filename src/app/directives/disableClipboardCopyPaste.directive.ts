import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appDisableClipboardCopyPaste]'
})
export class DisableClipboardCopyPasteDirective {

  constructor() { }
  // Prevent paste
  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    // console.log('Paste disabled!');
  }

  // Prevent copy
  @HostListener('copy', ['$event'])
  onCopy(event: ClipboardEvent) {
    event.preventDefault();
    // console.log('Copy disabled!');
  }

  // Prevent cut
  @HostListener('cut', ['$event'])
  onCut(event: ClipboardEvent) {
    event.preventDefault();
    // console.log('Cut disabled!');
  }

}
