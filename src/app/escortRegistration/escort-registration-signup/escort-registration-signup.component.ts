import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { interval } from 'rxjs';
import { AlertService } from 'src/app/services/alert.service';
import { EncryptionService } from 'src/app/services/encryption.service';
import { RegistrationService } from 'src/app/services/registration.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-escort-registration-signup',
  templateUrl: './escort-registration-signup.component.html',
  styleUrls: ['./escort-registration-signup.component.scss']
})
export class EscortRegistrationSignupComponent implements OnInit {

  escortRegistrationSignUpForm!:FormGroup
  escortRegistrationOTPForm!:FormGroup

  @ViewChild('otpContent') otpPopup:any;
  otpPopupModalRef:any;

  counter:number=60;
  resendOtpButton:Boolean=false
  mainLoader:Boolean=false
  isOtpPopupOpen:Boolean = false;
  interval$:any;
  fieldType:any;
  excortSignUpMobileNO:any
  OtpIdResponse:any;

  constructor(private _formBuilder:FormBuilder,private _registrationService:RegistrationService,
    private _modalService: NgbModal,private _alertService:AlertService,
    private _encryptionService:EncryptionService,private router:Router) { }

  ngOnInit() {
    this.escortRegistrationSignUpForm=this._formBuilder.group({
      escortEmail:['',[Validators.required,Validators.email]],
      escortMobile:['',[Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"),Validators.maxLength(10)]],
    })

    this.escortRegistrationOTPForm=this._formBuilder.group({
      escortSignUpOtp:['',[Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{4,6}$")]]
    })
  }

  get sportScientistMobile() {
    return this.escortRegistrationSignUpForm.get('escortMobile');
  }

  
  startCounter(){
    this.counter=60;
    this.resendOtpButton=false;
    this.interval$=interval(1000)
    .subscribe(val=>{
      if(this.counter==1){
        this.resendOtpButton=true;
        this.stopCounter();
      }
      this.counter--;
    });
  }

  stopCounter(){
    this.interval$.unsubscribe();
    // this.counter=0;
  }

  sendOtpPopUp(){
    this.otpPopupModalRef = this._modalService.open(this.otpPopup, { size: 'md',centered: true, backdrop: 'static',keyboard: false }); 
    this.isOtpPopupOpen = true; 
    this.startCounter();  
    this.otpPopupModalRef.result.then((x:any)=>{
      this.escortRegistrationOTPForm.controls['escortSignUpOtp'].reset();
      this.isOtpPopupOpen = false;
    }).catch((y:any)=>{
      this.escortRegistrationOTPForm.controls['escortSignUpOtp'].reset();
      this.isOtpPopupOpen = false;
    })   
  }

  clearField(field: 'EMAIL' | 'MOBILE') {
    if (field === 'EMAIL' && this.escortRegistrationSignUpForm.get('escortMobile')?.value)
      this.escortRegistrationSignUpForm.get('escortEmail')?.setValue(null);
    else if (this.escortRegistrationSignUpForm.get('escortEmail')?.value)
      this.escortRegistrationSignUpForm.get('escortMobile')?.setValue(null);
  }

  sportScientistSignUpMobile(){
    let oldOtpId =0;
    if(this.escortRegistrationSignUpForm.value.escortEmail!=null && this.escortRegistrationSignUpForm.controls["escortEmail"].valid){
      // this.mainLoader=true
      this.excortSignUpMobileNO=this.escortRegistrationSignUpForm.value.escortEmail
      this.fieldType = 2
      this.signupsportScientist(oldOtpId,this.escortRegistrationSignUpForm.value.escortEmail,this.fieldType)
      
    }else if(this.escortRegistrationSignUpForm.value.escortMobile!=null && this.escortRegistrationSignUpForm.controls["escortMobile"].valid){
      this.escortRegistrationSignUpForm.controls["escortEmail"].clearValidators()
      this.excortSignUpMobileNO=this.escortRegistrationSignUpForm.value.escortMobile;
      this.fieldType = 1
      this.signupsportScientist(oldOtpId,this.escortRegistrationSignUpForm.value.escortMobile,this.fieldType)

    } else {
      this.escortRegistrationSignUpForm.markAllAsTouched();
    }
  }

  signupsportScientist(oldOtpId:number,field:any,fieldType:any){
    this.mainLoader = true
    this._registrationService.SignUp(oldOtpId,field,fieldType).subscribe({
      next:(res: any)=>{
        //console.log(res)
        this.OtpIdResponse = res
        this.mainLoader = false;
        if(res>0){
          if (!this.isOtpPopupOpen) this.sendOtpPopUp()
        }else{
          this._alertService.swalPopErrorTimer('Already registered!')
        }
      },
      error:()=>{
        this.mainLoader = false;
        console.error("error caught in registration")
      }
    })  
  }

  sportScientistOtpVerifyFormSubmit(){
    if(this.escortRegistrationOTPForm.valid){
      this.mainLoader = true;
      this._registrationService.ConfirmRegisterationOtp(this.OtpIdResponse,this.escortRegistrationOTPForm.value.escortSignUpOtp).subscribe({
        next:(res:any)=>{
          this.mainLoader = false;
          const responseData = this._encryptionService.decryptionAES(res.data).split("_")
          if(JSON.parse(responseData[0].toLowerCase()) && JSON.parse(responseData[2]) === this.OtpIdResponse){
            this.otpPopupModalRef.close()    
            //'otp verified successFully'
            this._alertService.swalPopSuccessTimer('OTP verified successfully.')
            this.router.navigate(['/escortRegistration-signin',{fieldVal:this._encryptionService.encryptionAES(this.excortSignUpMobileNO),Type:this._encryptionService.encryptionAES(this.fieldType)}])
          }else{
            Swal.fire({
              text: "OTP not valid ",
              icon: 'warning',
            }).then((result) => {
              if (result.isConfirmed) {
                this.escortRegistrationOTPForm.controls['escortSignUpOtp'].reset()
              }
            })
          }
        },
        error:()=>{
          this.mainLoader = false;
          console.error('error caught in Confirm Registeration OTP')
        }
      })     

    }else{
      this.escortRegistrationOTPForm.markAllAsTouched()
    }
  }



}
