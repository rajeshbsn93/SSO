import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { interval } from 'rxjs';
import { LoaderComponent } from 'src/app/loader/loader.component';
import { AlertService } from 'src/app/services/alert.service';
import { EncryptionService } from 'src/app/services/encryption.service';
import { RegistrationService } from 'src/app/services/registration.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-booking-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  templateUrl: './booking-signup.component.html',
  styleUrls: ['./booking-signup.component.scss'],
})
export class BookingSignupComponent implements OnInit {
  @ViewChild('otpContent') otpPopup: any;
  otpPopupModalRef: any;
  counter: number = 60;
  interval$: any;
  athleteSignUpMobileForm!: FormGroup;
  athleteSignUpOtpVerifyForm!: FormGroup;
  resendOtpButton: boolean = false;
  athleteSignUpMobileNO: any;
  mainLoader: boolean = false;
  OtpIdResponse: any;
  fieldType: any;
  isOtpPopupOpen = false;

  constructor(
    private modalService: NgbModal,
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private registrationService: RegistrationService,
    private encriptionService: EncryptionService
  ) {}

  ngOnInit() {
    this.athleteSignUpMobileForm = this.formBuilder.group({
      athleteEmail: ['', [Validators.required, Validators.email]],
      athleteMobile: [
        '',
        [
          Validators.required,
          Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$'),
          Validators.maxLength(10),
        ],
      ],
    });

    this.athleteSignUpOtpVerifyForm = this.formBuilder.group({
      athleteSignUpOtp: [
        '',
        [Validators.required, Validators.pattern('^((\\+91-?)|0)?[0-9]{4,6}$')],
      ],
    });
  }

  get athleteMobile() {
    return this.athleteSignUpMobileForm.get('athleteMobile');
  }

  athleteSignUpMobile() {
    let oldOtpId = 0;
    if (
      this.athleteSignUpMobileForm.value.athleteEmail != null &&
      this.athleteSignUpMobileForm.controls['athleteEmail'].valid
    ) {
      // this.mainLoader=true
      this.athleteSignUpMobileNO =
        this.athleteSignUpMobileForm.value.athleteEmail;
      this.fieldType = 2;
      this.signupathlete(
        oldOtpId,
        this.athleteSignUpMobileForm.value.athleteEmail,
        this.fieldType
      );
    } else if (
      this.athleteSignUpMobileForm.value.athleteMobile != null &&
      this.athleteSignUpMobileForm.controls['athleteMobile'].valid
    ) {
      this.athleteSignUpMobileForm.controls['athleteEmail'].clearValidators();
      this.athleteSignUpMobileNO =
        this.athleteSignUpMobileForm.value.athleteMobile;
      this.fieldType = 1;
      this.signupathlete(
        oldOtpId,
        this.athleteSignUpMobileForm.value.athleteMobile,
        this.fieldType
      );
    } else {
      this.athleteSignUpMobileForm.markAllAsTouched();
    }
  }

  signupathlete(oldOtpId: number, field: any, fieldType: any) {
    this.mainLoader = true;
    this.registrationService.SignUp(oldOtpId, field, fieldType).subscribe({
      next: (res: any) => {
        //console.log(res)
        this.OtpIdResponse = res;
        this.mainLoader = false;
        if (res > 0) {
          if (!this.isOtpPopupOpen) this.sendOtpPopUp();
        } else {
          this.alertService.swalPopErrorTimer('Already registered!');
        }
      },
      error: () => {
        this.mainLoader = false;
        console.error('error caught in registration');
      },
    });
  }

  sendOtpPopUp() {
    this.otpPopupModalRef = this.modalService.open(this.otpPopup, {
      size: 'md',
      centered: true,
      backdrop: 'static',
      keyboard: false,
    });
    this.isOtpPopupOpen = true;
    this.startCounter();
    this.otpPopupModalRef.result
      .then((x: any) => {
        this.athleteSignUpOtpVerifyForm.controls['athleteSignUpOtp'].reset();
        this.isOtpPopupOpen = false;
      })
      .catch((y: any) => {
        this.athleteSignUpOtpVerifyForm.controls['athleteSignUpOtp'].reset();
        this.isOtpPopupOpen = false;
      });
  }

  startCounter() {
    this.counter = 60;
    this.resendOtpButton = false;
    this.interval$ = interval(1000).subscribe((val) => {
      if (this.counter == 1) {
        this.resendOtpButton = true;
        this.stopCounter();
      }
      this.counter--;
    });
  }

  stopCounter() {
    this.interval$.unsubscribe();
    // this.counter=0;
  }

  athleteOtpVerifyFormSubmit() {
    if (this.athleteSignUpOtpVerifyForm.valid) {
      this.mainLoader = true;
      this.registrationService
        .ConfirmRegisterationOtp(
          this.OtpIdResponse,
          this.athleteSignUpOtpVerifyForm.value.athleteSignUpOtp
        )
        .subscribe({
          next: (res:any) => {
            this.mainLoader = false;
            const responseData = this.encriptionService.decryptionAES(res.data).split("_");
            if (JSON.parse(responseData[0].toLowerCase()) && JSON.parse(responseData[2]) === this.OtpIdResponse) {
              this.otpPopupModalRef.close();
              //'otp verified successFully'
              this.alertService.swalPopSuccessTimer(
                'OTP verified successFully'
              );
              this.router.navigate([
                '/booking-signin',
                {
                  fieldVal: this.encriptionService.encryptionAES(
                    this.athleteSignUpMobileNO
                  ),
                  Type: this.encriptionService.encryptionAES(this.fieldType),
                },
              ]);
            } else {
              Swal.fire({
                text: 'OTP not valid ',
                icon: 'warning',
              }).then((result) => {
                if (result.isConfirmed) {
                  this.athleteSignUpOtpVerifyForm.controls[
                    'athleteSignUpOtp'
                  ].reset();
                }
              });
            }
          },
          error: () => {
            this.mainLoader = false;
            console.error('error caught in ConfirmRegisterationOtp');
          },
        });
    } else {
      this.athleteSignUpOtpVerifyForm.markAllAsTouched();
    }
  }

  clearField(field: 'EMAIL' | 'MOBILE') {
    if (
      field === 'EMAIL' &&
      this.athleteSignUpMobileForm.get('athleteMobile')?.value
    )
      this.athleteSignUpMobileForm.get('athleteEmail')?.setValue(null);
    else if (this.athleteSignUpMobileForm.get('athleteEmail')?.value)
      this.athleteSignUpMobileForm.get('athleteMobile')?.setValue(null);
  }
}
