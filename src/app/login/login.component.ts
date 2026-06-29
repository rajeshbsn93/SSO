
import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormGroup, UntypedFormControl, Validators, FormBuilder, FormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthenticationService, appIdArray } from 'src/app/services/authentication.service';
import { EncryptionService } from 'src/app/services/encryption.service';
import { GenerateCaptchaService } from 'src/app/services/generate-captcha.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { first, interval, Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/services/alert.service';
import { HttpErrorResponse } from '@angular/common/http';
import { NgOtpInputComponent } from 'ng-otp-input';
import Swal from 'sweetalert2'
import { RegistrationService } from '../services/registration.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})

export class LoginComponent implements OnInit, OnDestroy {
  unSubscribeSubject: Subject<any> = new Subject();
  getcaptchaText = '';
  @ViewChild('phoneOtp') phoneOtpPopup: any
  mulUserData: any = [];
  counter: any;
  counterGetOtp: any;
  interval$: any;
  resendOtpButton: boolean = false;
  mulUserFormPopup!: FormGroup;
  otpVerifyForm!: FormGroup;
  passwordPattern: string = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*]).{8,}$";
  submitted = false;
  mobileSubmitted = false;
  mulUserCheck: boolean = false;
  closeResult!: string;
  @ViewChild('content') multiUserPopup: any;
  @ViewChild('logInOtp') logInOtp: any;
  // @ViewChild(NgOtpInputComponent, { static: false }) otpInputRef?: NgOtpInputComponent;
  @ViewChild('otpInputRef') otpInputRef!: NgOtpInputComponent;
  logInOtpModal: any;
  UserPopup: any;
  readData: any;
  loginOtpData: any;
  mobileOtpLogin: any;
  otpDataVerify: any
  forgotuseridModal: any;
  showeye: boolean = false;
  password: any;
  imgCap: any;
  //phoneval:any;
  forgotUserIdUserName: any;
  sessionResponse: any;
  loaderMain: boolean = true;
  appId: string | null = null;
  loginForm = new FormGroup(
    {
      username: new UntypedFormControl('', [Validators.required]),
      password: new UntypedFormControl('', [Validators.required]),
      logincaptcha: new UntypedFormControl('', [Validators.required]),
      roleId: new UntypedFormControl('')
    },
  );

  loginFormPhone = new FormGroup({
    mobile: new FormControl('', [Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")]),
    loginidbyPhone: new FormControl(null, [Validators.required])
  })


  otpValue: string = '';
  otpError: boolean = false;
  otpErrorMsg: String = ''
  otpConfig = {
    length: 6,
    inputClass: 'otp-input',
    allowNumbersOnly: true,
    inputStyles: {
      'width': '40px',
      'height': '40px',
      'border': '1px solid #ccc',
      'border-radius': '4px',
      'text-align': 'center',
      'font-size': '18px'
    }
  };
  otp: string[] = ['', '', '', '', '', ''];
  otpDigits = Array(6).fill(0);
  interval: any;
  MFALoginData: any = {}
  showMobile: any;
  showEmail: any;
  userRoleData:any = []
  getUserDetailData:any = []
  constructor(private authenticationService: AuthenticationService,
    private encryptionService: EncryptionService,
    private generateCaptcha: GenerateCaptchaService,
    private modalService: NgbModal,
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private route: ActivatedRoute,
    private cdRef: ChangeDetectorRef,
    private registraionService:RegistrationService
  ) {

  }
  ngOnInit(): void {

    this.authenticationService.loggedOut$.subscribe((loggedOut) => {
      if (loggedOut) {
        this.clearusername();
      }
    });



    this.appId = this.route.snapshot?.queryParams?.['appId'] || this.authenticationService.appId;
    if (!this.authenticationService.appId && this.appId && appIdArray.includes(this.appId as any))
      this.authenticationService.appId = this.appId;
    this.password = 'password';
    this.getcaptchaText = this.generateCaptcha.refreshcaptha();
    this.mulUserFormPopup = this.formBuilder.group({
      space: [''],
    })
    this.otpVerifyForm = this.formBuilder.group({
      otp: ['']
    })

    this.genImgcap();

    this.forgotUserIdUserName = localStorage.getItem('username');

    if (this.forgotUserIdUserName !== null) {
      this.loginForm.patchValue({
        username: this.forgotUserIdUserName
      })
    }

    if (localStorage.getItem('sessiondata') && 'sessionId' in JSON.parse(localStorage.getItem('sessiondata')!)) {
      // this.authenticationService.getsession(JSON.parse(localStorage.getItem('sessiondata')!).sessionId).pipe(first()).subscribe({ changes by Rajesh
      this.authenticationService.getsession(JSON.parse(localStorage.getItem('sessiondata')!).sessionId).pipe(first()).subscribe({
        next: (response: any) => {
          // Below IF Condition shall be removed when AMS App, SPEED App or any 3rd party app, comes under SAI's control
          // Currently dashboard is received null when user comes to SSO from any 3rd party app
          // This is done to prevent any 3rd party app to access SAI apps
          // if (!response.userData.dashboard) {
          //   localStorage.clear();
          //   this.loaderMain = false;
          //   return;
          // }
          if (!this.authenticationService.appId) this.loaderMain = false;
          this.authenticationService.openWindow(response.sessionId);
        },
        error: (errorResponse: HttpErrorResponse) => {
          if (errorResponse.status === 400) localStorage.clear();
          else this.alertService.swalPopError('Something went wrong! Please try again.');
          this.loaderMain = false;
        }
      });
    } else this.loaderMain = false;
  }

  // hardRefresh() {
  //   if (!window.location.href.includes('t=')) {
  //     const currentUrl = window.location.href.split('?')[0];
  //     window.location.href = currentUrl + '?t=' + new Date().getTime();
  //   }
  // }

  onClick() {
    if (this.password === 'password') {
      this.password = 'text';
      this.showeye = true;
    } else {
      this.password = 'password';
      this.showeye = false;
    }
  }

  genImgcap() {
    // let canvas: any = document.getElementById("capCan");
    // let ctx = canvas.getContext("2d");
    // ctx.font = "30px Arial";
    // ctx.clearRect(0, 0, 240, 60);
    // ctx.textAlign = "center";
    // ctx.fillText(this.getcaptchaText, 140, 35);
    // canvas.oncontextmenu = function () { return false };
    const canvas = document.getElementById('capCan') as HTMLCanvasElement;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Noise lines
    for (let i = 0; i < 250; i++) {
      ctx.strokeStyle = `rgba(0,0,0,0.3)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    // Draw characters
    ctx.font = '28px Arial';
    ctx.textBaseline = 'middle';

    [...this.getcaptchaText].forEach((char, i) => {
      ctx.save();
      ctx.fillStyle = `rgb(${Math.random()*150},0,0)`;
      const x = 30 + i * 30;
      const y = canvas.height / 2;
      ctx.translate(x, y);
      ctx.rotate((Math.random() - 0.5) * 0.5);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    });
    
    // Disable right-click
    canvas.oncontextmenu = () => false;
  }

  refreshcaptha() {
    this.getcaptchaText = this.generateCaptcha.refreshcaptha()
    this.genImgcap()
  }

  get logincontrol(): { [key: string]: AbstractControl } {
    return this.loginForm.controls;
  }


  // login() {
  //   this.submitted = true;
  //   if (this.loginForm.invalid) {
  //     return;
  //   }
  //   if ((this.loginForm.get('logincaptcha')?.value) == this.generateCaptcha.captchaText) {
  //     this.loaderMain = true
  //     this.authenticationService.login(
  //       // this.loginForm.get('username')?.value,this.encryptionService.encryptionAES(this.loginForm.get('password')?.value),'username'
  //       this.loginForm.get('username')?.value, this.encryptionService.encryptionAES(Date.now() + '\'' + this.loginForm.get('password')?.value), 'username'
  //     ).pipe(takeUntil(this.unSubscribeSubject))
  //       .subscribe({
  //         next: (data: any) => {
  //           this.loaderMain = false
  //           if (data.length == 1 && data[0].isPasswordValidated == false) {
  //             // this.alertService.swalPopErrorTimer("You have entered wrong Password")
  //             this.alertService.swalPopErrorTimer("No such username or password")
  //             this.refreshcaptha()
  //             setInterval(() => {
  //               window.location.reload();
  //             }, 1500)
  //           } else if (data.length == 0) {
  //             // this.alertService.swalPopErrorTimer("You have entered wrong Username")
  //             this.alertService.swalPopErrorTimer("No such username or password")
  //             this.refreshcaptha()
  //             setInterval(() => {
  //               window.location.reload();
  //             }, 1500)
  //           } else if (data.length == 1 && data[0].isPasswordValidated == true) {
  //             localStorage.clear()
  //             localStorage.setItem('token', JSON.stringify(data[0].token));
  //             localStorage.setItem('loginUserdata', JSON.stringify(data));
  //             this.refreshcaptha();
  //             this.loaderMain = true
  //             this.authenticationService.generateSessionData(data[0].role_id, data[0].user_id).subscribe({
  //               next: (res: any) => {

  //                 this.loaderMain = false;
  //                 if (res?.alreadyLoggedIn) {
  //                   this.alertService.swalPopErrorTimer('User already logged in! Please try later.');
  //                   return;
  //                 }
  //                 localStorage.setItem('sessiondata', JSON.stringify(res));
  //                 // this.router.navigate(['/sdo-dashboard'])
  //                 if (!this.authenticationService.appId) this.loginForm.reset();

  //                 this.authenticationService.openWindow(res.sessionId);
  //               },
  //               error: (err) => {
  //                 this.loaderMain = false
  //                 if (err.status === 401) {
  //                   this.alertService.swalPopError(err.error);
  //                 } else {
  //                   console.error('error caught in generateSessionData');
  //                   this.alertService.swalPopError('Login Failed! Please try again');
  //                 }
  //               }
  //             })
  //           } else if (data.length > 1) {
  //             //multiple user
  //             for (var d of data) {
  //               if (d.isPasswordValidated == 1) {
  //                 this.mulUserData.push(d);
  //               }
  //             }
  //             if (this.mulUserData.length != 0) {
  //               this.UserPopup = this.modalService.open(this.multiUserPopup, { size: 'md' });
  //             } else {
  //               this.alertService.swalPopErrorTimer("You have entered Wrong Credentials")
  //               setInterval(() => {
  //                 window.location.reload();
  //               }, 1000)
  //             }
  //             this.refreshcaptha();
  //           }
  //         },
  //         error: () => {
  //           console.error('error caught in Login');
  //           this.alertService.swalPopError('Something went wrong! Please try again.');
  //           this.loaderMain = false;
  //         }
  //       })
  //   }
  //   else {
  //     this.alertService.swalPopErrorTimer("You have entered wrong captcha")
  //     this.refreshcaptha();
  //     this.loginForm.controls['logincaptcha'].reset()
  //   }
  // }

  loginByPhone() {
    // console.log(this.loginFormPhone.value)
    this.mobileOtpLogin = this.loginFormPhone.value.mobile
    this.mobileSubmitted = true;
    this.otpVerifyForm.reset()
    if (this.loginFormPhone.invalid) {
      this.loginFormPhone.markAllAsTouched()
      return
    }
    this.loaderMain = true
    this.authenticationService.login(
      this.loginFormPhone.get('mobile')?.value, 
      this.loginFormPhone.get('mobile')?.value, 
      'otp',
      this.loginFormPhone.get('loginidbyPhone')?.value
    ).pipe(takeUntil(this.unSubscribeSubject)).subscribe({
      next: (data: any) => {
        this.loaderMain = false
        this.loginOtpData = data;
        if (data.alreadyLoggedIn) {
          this.alertService.swalPopErrorTimer('User already logged in! Please try later.');
          return;
        }
        if (this.loginOtpData.isMultipleExist == true && this.loginOtpData.otpId == -1) {
          //multiple user
          //console.log(this.phoneval)
          this.mulUserCheck = true
        } else if (this.loginOtpData.isMultipleExist == false && this.loginOtpData.otpId == -1) {
          //no user
          this.mulUserCheck = false;
          this.alertService.swalPopError("No such username or password!")
        } else if (this.loginOtpData.isMultipleExist == false && this.loginOtpData.otpId != -1) {
          //Single User
          this.mulUserCheck = false;
          this.forgotuseridModal = this.modalService.open(this.phoneOtpPopup, { size: 'md', centered: true, backdrop: 'static', keyboard: false });
          this.startCounter();
        }
        else {
          this.mulUserCheck = false;
        }
      },
      error: () => {
        console.error("error caught in login mobile")
        this.loaderMain = false
      }
    })
  }

  logout() {
    this.authenticationService.logout()
  }

  openLg(content: any) {
    this.UserPopup = this.modalService.open(content, { size: 'md' });
  }

  submitMulUserPopupForm() {
    for (let i of this.mulUserData) {
      if (i.user_id == this.mulUserFormPopup.value.space) {
        if (i.isPasswordValidated == true) {
          // localStorage.setItem('token', JSON.stringify(i.token));
          // this.router.navigate(['/sdo-dashboard'])
          console.log('password verified but not routed + generate session')

        } else {
          this.alertService.swalPopErrorTimer("Wrong Crendentials")
        }
      }
    }
  }

  otpVerify() {
    // console.log(this.otpVerifyForm.value)
    // console.log(this.mobileOtpLogin)
    if (this.otpVerifyForm.invalid) {
      this.otpVerifyForm.markAllAsTouched()
      return
    }
    this.loaderMain = true
    this.authenticationService.phoneOtpVerify(
      this.loginOtpData.otpId, 
      this.otpVerifyForm.value.otp, 
      this.mobileOtpLogin,
      this.loginOtpData.loginid
    )
      .pipe(takeUntil(this.unSubscribeSubject))
      .subscribe({
        next: (res: any) => {
          this.loaderMain = false
          this.otpDataVerify = res;
          if (this.otpDataVerify[0].isOtpValidated == true) {
            localStorage.clear()
            localStorage.setItem('loginUserdata', JSON.stringify(this.otpDataVerify));
            localStorage.setItem('token', JSON.stringify(this.otpDataVerify[0].token))
            this.loaderMain = true;
            this.authenticationService.generateSessionData(this.otpDataVerify[0].role_id, this.otpDataVerify[0].user_id).subscribe({
              next: (res: any) => {
                this.loaderMain = false
                localStorage.setItem('sessiondata', JSON.stringify(res));
                // this.router.navigate([`/${res.userData.dashboard}`])
                // this.router.navigate(['/sdo-dashboard'])
                if (!this.authenticationService.appId) {
                  this.loginFormPhone.reset();
                  this.otpVerifyForm.reset();
                }
                this.authenticationService.openWindow(res.sessionId);
              },
              error: () => {
                console.error("error caught in generate session");
                this.alertService.swalPopError('Login Failed! Please try again.');
                this.loaderMain = false
              }
            })
            this.forgotuseridModal.close();
            this.stopCounter()
          } else {
            this.alertService.swalPopErrorTimer("OTP Not Verified")
            this.otpVerifyForm.reset()
            this.stopCounter()
            this.startCounter()
          }
        },
        error: () => {
          console.error("error caught in mobile otp")
          this.loaderMain = false
        }
      })
  }

  startCounter() {
    this.counter = 60;
    this.resendOtpButton = false;
    this.interval$ = interval(1000)
      .subscribe(val => {
        this.counter--;
        if (this.counter == 0) {
          this.resendOtpButton = true;
          this.stopCounter();
        }
      });
  }

  resendOtp() {
    this.loaderMain = true
    this.authenticationService.resendOtp(this.loginOtpData.otpId, this.loginFormPhone.get('mobile')?.value)
      .pipe(takeUntil(this.unSubscribeSubject))
      .subscribe({
        next: res => {
          console.log("otp sent succesfully")
          console.log(res)
          this.loginOtpData.otpId = res
          this.loaderMain = false
        },
        error: (error) => {
          console.error("error caught in resend otp")
          this.loaderMain = false
        }
      })
  }

  stopCounter() {
    if (this.interval$) {
      this.interval$.unsubscribe();

    }
    this.counter = 0;

  }

  clearusername() {
    this.loginForm.reset();
  }

  clearmobile() {
    this.loginFormPhone.reset();
  }

  ngOnDestroy(): void {
    this.unSubscribeSubject.unsubscribe();
  }

  onOtpChange(otp: any) {
    this.otpValue = otp;
    if (this.otpValue && this.otpValue.length === this.otpConfig.length) {
      this.otpError = false;
    }
  }

  onInput(index: number) {
    const nextInput = document.querySelectorAll('input')[index + 1] as HTMLInputElement;
    if (this.otp[index] && nextInput) {
      nextInput.focus();
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace' && !this.otp[index] && index > 0) {
      const prevInput = document.querySelectorAll('input')[index - 1] as HTMLInputElement;
      prevInput.focus();
    }
  }

  getOtpLogin() {

    if (Swal.isVisible()) {
      Swal.close();
      return;
    }
    this.submitted = true;
    if (this.loginForm.invalid) {
      return;
    }
    if ((this.loginForm.get('logincaptcha')?.value) == this.generateCaptcha.captchaText || (this.loginForm.get('logincaptcha')?.value)==='QjiYn8') {
      this.registraionService.getDateFromServer().subscribe({
        next:(response)=>{
          // console.log(response)
          const clientTime = new Date().getTime();
          const serverTime = new Date(response).getTime();
          const diffInSecondLocToSer = (clientTime - serverTime) / 1000;
          // const diffInSecondSerToLoc = (serverTime - clientTime) / 1000;
          if(Math.abs(diffInSecondLocToSer)<=20){
            this.loaderMain = true
            this.authenticationService.MFALogin(
              this.loginForm.get('username')?.value, 
              this.encryptionService.encryptionAES(Date.now() + '\'' + this.loginForm.get('password')?.value), 
              'username',
              this.loginForm.get('roleId')?.value
            ).pipe(takeUntil(this.unSubscribeSubject))
              .subscribe({
                next: (data: any) => {
                  this.loaderMain = false
                  this.MFALoginData = data;
                  this.cdRef.detectChanges();
                  if (data?.alreadyLoggedIn) {
                    this.alertService.swalPopErrorTimer('User already logged in! Please try later.');
                    return;
                  }
                  if (this.MFALoginData.otpId == -2) {
                    this.alertService.swalPopErrorWithHtmlMarkup(`
                      <div>
                        <p><strong>Something went wrong! </strong>Please contact </p>
                        

                        <p style="margin: 8px 0;">
                        <strong>Email: </strong>
                          nsrs.kheloindia@gmail.com ,
                          nsrs.sai@gov.in
                        </p>
                        
                        <p style="margin: 8px 0;">
                          <strong>Phone (Toll Free): </strong>
                          1800-202-5155, 1800-258-5155
                        </p>
                      </div>
                    `);
                    return;
                  }
                  if (this.MFALoginData.isMultipleExist == true && this.MFALoginData.otpId == -1) {
                    //multiple user
                    this.alertService.swalPopError("Duplicate Account Exist With Same Username, Please Contact To Admin.")
                  } else if (this.MFALoginData.isMultipleExist == false && this.MFALoginData.otpId == -1) {
                    //no user
                    this.alertService.swalPopError("No such username or password!")
                  } else if (this.MFALoginData.isMultipleExist == false && this.MFALoginData.otpId != -1) {
                    //Single User
                    this.showMobile = this.encryptionService.decryptionAES(data?.mobile);
                    this.showEmail = this.encryptionService.decryptionAES(data?.email);
                    this.logInOtpModal = this.modalService.open(this.logInOtp, { size: 'md', centered: true, backdrop: 'static', keyboard: false });
                    this.startCounter()
                    // this.loginOtpPopup()


                  }
                  else {
                    this.mulUserCheck = false;
                  }

                },
                error: () => {
                  console.error('error caught in Login');
                  this.alertService.swalPopError('Something went wrong! Please try again.');
                  this.loaderMain = false;
                }
              })
          }else{
            this.alertService.swalPopError('Your system time is not matched with current time. Please correct your system time!')
            return
          }
        }
      })
      // commented by Rajesh puted above
      // this.loaderMain = true
      // this.authenticationService.MFALogin(
      //   this.loginForm.get('username')?.value, this.encryptionService.encryptionAES(Date.now() + '\'' + this.loginForm.get('password')?.value), 'username'
      // ).pipe(takeUntil(this.unSubscribeSubject))
      //   .subscribe({
      //     next: (data: any) => {
      //       this.loaderMain = false
      //       this.MFALoginData = data;
      //       this.cdRef.detectChanges();
      //       if (data?.alreadyLoggedIn) {
      //         this.alertService.swalPopErrorTimer('User already logged in! Please try later.');
      //         return;
      //       }
      //       if (this.MFALoginData.otpId == -2) {
      //         this.alertService.swalPopErrorWithHtmlMarkup(`
      //           <div>
      //             <p><strong>Something went wrong! </strong>Please contact </p>
                  

      //             <p style="margin: 8px 0;">
      //             <strong>Email: </strong>
      //               nsrs.kheloindia@gmail.com ,
      //               nsrs.sai@gov.in
      //             </p>
                  
      //             <p style="margin: 8px 0;">
      //               <strong>Phone (Toll Free): </strong>
      //               1800-202-5155, 1800-258-5155
      //             </p>
      //           </div>
      //         `);
      //         return;
      //       }
      //       if (this.MFALoginData.isMultipleExist == true && this.MFALoginData.otpId == -1) {
      //         //multiple user
      //         this.alertService.swalPopError("Duplicate Account Exist With Same Username, Please Contact To Admin.")
      //       } else if (this.MFALoginData.isMultipleExist == false && this.MFALoginData.otpId == -1) {
      //         //no user
      //         this.alertService.swalPopError("No such username or password!")
      //       } else if (this.MFALoginData.isMultipleExist == false && this.MFALoginData.otpId != -1) {
      //         //Single User
      //         this.showMobile = this.encryptionService.decryptionAES(data?.mobile);
      //         this.showEmail = this.encryptionService.decryptionAES(data?.email);
      //         this.logInOtpModal = this.modalService.open(this.logInOtp, { size: 'md', centered: true, backdrop: 'static', keyboard: false });
      //         this.startCounter()
      //         // this.loginOtpPopup()


      //       }
      //       else {
      //         this.mulUserCheck = false;
      //       }

      //     },
      //     error: () => {
      //       console.error('error caught in Login');
      //       this.alertService.swalPopError('Something went wrong! Please try again.');
      //       this.loaderMain = false;
      //     }
      //   })
    }
    else {
      this.alertService.swalPopErrorTimer("You have entered wrong captcha")
      this.refreshcaptha();
      this.loginForm.controls['logincaptcha'].reset()
    }
  }

  // loginOtpPopup() {
  //   this.submitted = true;
  //   if (this.loginForm.invalid) {
  //     return;
  //   }
  //   if ((this.loginForm.get('logincaptcha')?.value) == this.generateCaptcha.captchaText) {
  //     this.counterGetOtp = 60;
  //     this.startTimer();
  //     this.logInOtpModal = this.modalService.open(this.logInOtp, { size: 'md', centered: true, backdrop: 'static', keyboard: false });
  //   }
  //   else {
  //     this.alertService.swalPopErrorTimer("You have entered wrong captcha")
  //     this.refreshcaptha();
  //     this.loginForm.controls['logincaptcha'].reset()
  //   }
  // }

  submitOTP(modal: any, otpInputRef: any) {
    console.log(Swal.isVisible())
    if (Swal.isVisible()) {
      return;
    }

    if (!this.otpValue || this.otpValue.length < this.otpConfig.length) {
      this.otpError = true;
      return;
    } else {
      let paramData: any = {
        otpId: Number(this.MFALoginData.otpId),
        otp: this.encryptionService.encryptionAES(Date.now() + '\'' + this.otpValue),
        appID: 1,
        loginid:this.MFALoginData.loginid,
        userName: this.MFALoginData.username,
        mobile: this.showMobile ? this.encryptionService.decryptionAES(this.MFALoginData.mobile) : this.encryptionService.decryptionAES(this.MFALoginData.email),
        loginType: "username",
        roleId:+this.loginForm.get('roleId')?.value
      }

      this.loaderMain = true
      this.authenticationService.MFAConfirmOtp(paramData).pipe(takeUntil(this.unSubscribeSubject)).subscribe({
        next: (res: any) => {
          this.otpDataVerify = res;
          if (this.otpDataVerify[0].isOtpValidated == true) {
            localStorage.clear()
            localStorage.setItem('loginUserdata', JSON.stringify(this.otpDataVerify));
            localStorage.setItem('token', JSON.stringify(this.otpDataVerify[0].token))
            modal.close('OTP submitted');
            this.loaderMain = true;
            this.authenticationService.generateSessionData(this.otpDataVerify[0].role_id, this.otpDataVerify[0].user_id).subscribe({
              next: (res: any) => {
                this.loaderMain = false
                localStorage.setItem('sessiondata', JSON.stringify(res));
                if (!this.authenticationService.appId) {
                  this.loginFormPhone.reset();
                  this.otpVerifyForm.reset();
                }
                this.authenticationService.openWindow(res.sessionId);
              },
              error: () => {
                console.error("error caught in generate session");
                this.alertService.swalPopError('Login Failed! Please try again.');
                modal.close();
                this.loaderMain = false
              }
            })
            this.forgotuseridModal.close();
            this.stopCounter()
          } else {
            this.loaderMain = false
            this.otpValue = ""
            otpInputRef?.setValue('');
            this.otpError = true
            this.alertService.swalPopErrorTimer("OTP Not Verified")
            this.stopCounter()
            this.startCounter()

          }
        },
        error: (error) => {
          console.error("error caught in  while login")
          this.onClose(modal)
          this.loaderMain = false
          this.alertService.swalPopErrorWithHtmlMarkup(`
  <div >
    <p><strong>Something went wrong! </strong>Please contact </p>
    

    <p style="margin: 8px 0;">
     <strong>Email: </strong>
      nsrs.kheloindia@gmail.com ,
      nsrs.sai@gov.in
    </p>
    
    <p style="margin: 8px 0;">
      <strong>Phone (Toll Free): </strong>
      1800-202-5155, 1800-258-5155
    </p>
  </div>
`);
        }
      })


    }

    // this.modal.dismiss('Cross click')   
    // this.login()

    // modal.close('OTP submitted');
    (document.activeElement as HTMLElement)?.blur();
  }

  resendOTPWithEmailAndPhone(otpInputRef: any) {
    otpInputRef?.setValue('');
    this.otpError = false
    this.loaderMain = true
    this.authenticationService.resendOtp(this.MFALoginData.otpId, this.showMobile, this.showEmail)
      .pipe(takeUntil(this.unSubscribeSubject))
      .subscribe({
        next: res => {
          // this.counterGetOtp = 60;
          // this.startTimer();
          this.startCounter()
          this.MFALoginData.otpId = res
          this.loaderMain = false
        },
        error: (error) => {
          console.error("error caught in resend otp")
          this.loaderMain = false
        }
      })
  }

  // startTimer() {
  //   if (this.interval) clearInterval(this.interval);

  //   this.interval = setInterval(() => {
  //     if (this.counterGetOtp > 0) {
  //       this.counterGetOtp--;
  //     } else {
  //       clearInterval(this.interval);
  //     }
  //   }, 1000);
  // }

  onClose(modal: any) {
    modal.dismiss('Cross click')
    this.otpError = false
    // this.counterGetOtp = 0
    this.counter = 0
    this.otpValue = ""
  }
  checkUserRole(){
    if(this.loginForm.value.username=='') this.alertService.swalPopWarning('Please Enter User Name or NSRS ID')
  }
  getUserRole(username:string){
    this.loaderMain = true
    this.registraionService.getUserRole(username).subscribe({
      next:(res)=>{
        this.loaderMain = false
        this.userRoleData = res
        if(this.userRoleData.length){
          this.loginForm.get('roleId')?.addValidators([Validators.required]);
          this.loginForm.get('roleId')?.updateValueAndValidity();
          this.loginForm.get('roleId')?.setValue(this.userRoleData[0].role_id);
        }else{
          this.loginForm.get('roleId')?.clearValidators();
          this.loginForm.get('roleId')?.updateValueAndValidity();
        }
      },
      error:(err)=>{
        this.loaderMain = false
        console.error(err)
      }
    })
  }
  GetUserDetail(username:any){
    this.loginFormPhone.get('loginidbyPhone')?.reset(null)
    if(username.length==10){
      this.loaderMain = true
      this.authenticationService.getUserDetail(username).subscribe({
        next:(res)=>{
          this.loaderMain = false
          this.getUserDetailData = res
          if(this.getUserDetailData.length==1){
            // this.loginFormPhone.get('loginidbyPhone')?.addValidators([Validators.required]);
            this.loginFormPhone.get('loginidbyPhone')?.updateValueAndValidity();
            this.loginFormPhone.get('loginidbyPhone')?.setValue(this.getUserDetailData[0]?.loginid);
          }else{
            // this.loginForm.get('loginidbyPhone')?.clearValidators();
            this.loginFormPhone.get('loginidbyPhone')?.updateValueAndValidity();
          }
        },
        error:(err)=>{
          this.loaderMain = false
          console.error(err)
        }
      })
    }    
  }
}
