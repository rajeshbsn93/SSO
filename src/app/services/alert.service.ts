import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  constructor() { }

  swalPopSuccess(textMsg:string){
    Swal.fire({
      position: 'center',
      icon: 'success',
      text: textMsg,
      showConfirmButton: true,
    });
  }

  swalPopError(textMsg:string){
    Swal.fire({
      position: 'center',
      icon: 'error',
      text: textMsg,
      showConfirmButton: true,
    });
  }

  swalPopSuccessTimer(textMsg:string){
    Swal.fire({
      position: 'center',
      icon: 'success',
      text: textMsg,
      timer:3000
    });
  }

  swalPopErrorTimer(textMsg:string){
    Swal.fire({
      position: 'center',
      icon: 'error',
      text: textMsg,
      timer:3000
    });
  }
  swalPopWarningTimer(textMsg:string){
    Swal.fire({
      position: 'center',
      icon: 'warning',
      text: textMsg,
      timer:2000
    });
  }
  swalPopWarning(textMsg:string){
    Swal.fire({
      position: 'center',
      icon: 'warning',
      text: textMsg,
      showConfirmButton:true
    });
  }

swalPopErrorWithHtmlMarkup(htmlMsg: string) {
  Swal.fire({
    position: 'center',
    icon: 'error',
    html: htmlMsg, // ✅ Use 'html' instead of 'text'
    showConfirmButton: true,
  });
}

swalPopWarning1(textMsg: string) {
  return Swal.fire({
    position: 'center',
    icon: 'warning',
    text: textMsg,
    showConfirmButton: true,
    showCancelButton: false,         
    confirmButtonText: 'Redirect to Registration',
    cancelButtonText: 'Stay Here',
    allowOutsideClick: false         
  });
}

}
