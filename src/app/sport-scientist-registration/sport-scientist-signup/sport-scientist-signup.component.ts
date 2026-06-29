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
  selector: 'app-sport-scientist-signup',
  templateUrl: './sport-scientist-signup.component.html',
  styleUrls: ['./sport-scientist-signup.component.scss']
})
export class SportScientistSignupComponent implements OnInit {

  @ViewChild('otpContent') otpPopup:any;
  otpPopupModalRef:any;
  counter:number=60;
  interval$:any;
  sportScientistSignUpMobileForm!:FormGroup
  sportScientistSignUpOtpVerifyForm!:FormGroup
  resendOtpButton:boolean=false
  sportScientistSignUpMobileNO:any
  mainLoader:boolean=false;
  OtpIdResponse:any;
  fieldType:any;
  isOtpPopupOpen = false;

  constructor(
    private modalService: NgbModal,
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private registrationService: RegistrationService,
    private encriptionService: EncryptionService
    ) { }

  ngOnInit() {
    this.sportScientistSignUpMobileForm=this.formBuilder.group({
      sportScientistEmail:['',[Validators.required,Validators.email]],
      sportScientistMobile:['',[Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"),Validators.maxLength(10)]],
    })

    this.sportScientistSignUpOtpVerifyForm=this.formBuilder.group({
      sportScientistSignUpOtp:['',[Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{4,6}$")]]
    })
  }

  get sportScientistMobile() {
    return this.sportScientistSignUpMobileForm.get('sportScientistMobile');
  }

  sportScientistSignUpMobile(){
    let oldOtpId =0;
    if(this.sportScientistSignUpMobileForm.value.sportScientistEmail!=null && this.sportScientistSignUpMobileForm.controls["sportScientistEmail"].valid){
      // this.mainLoader=true
      this.sportScientistSignUpMobileNO=this.sportScientistSignUpMobileForm.value.sportScientistEmail
      this.fieldType = 2
      this.signupsportScientist(oldOtpId,this.sportScientistSignUpMobileForm.value.sportScientistEmail,this.fieldType)
      
    }else if(this.sportScientistSignUpMobileForm.value.sportScientistMobile!=null && this.sportScientistSignUpMobileForm.controls["sportScientistMobile"].valid){
      this.sportScientistSignUpMobileForm.controls["sportScientistEmail"].clearValidators()
      this.sportScientistSignUpMobileNO=this.sportScientistSignUpMobileForm.value.sportScientistMobile;
      this.fieldType = 1
      this.signupsportScientist(oldOtpId,this.sportScientistSignUpMobileForm.value.sportScientistMobile,this.fieldType)

    } else {
      this.sportScientistSignUpMobileForm.markAllAsTouched();
    }
  }

  signupsportScientist(oldOtpId:number,field:any,fieldType:any){
    this.mainLoader = true
    this.registrationService.SignUp(oldOtpId,field,fieldType).subscribe({
      next:(res: any)=>{
        //console.log(res)
        this.OtpIdResponse = res
        this.mainLoader = false;
        if(res>0){
          if (!this.isOtpPopupOpen) this.sendOtpPopUp()
        }else{
          this.alertService.swalPopErrorTimer('Already registered!')
        }
      },
      error:()=>{
        this.mainLoader = false;
        console.error("error caught in registration")
      }
    })  
  }

  sendOtpPopUp(){
    this.otpPopupModalRef = this.modalService.open(this.otpPopup, { size: 'md',centered: true, backdrop: 'static',keyboard: false }); 
    this.isOtpPopupOpen = true; 
    this.startCounter();  
    this.otpPopupModalRef.result.then((x:any)=>{
      this.sportScientistSignUpOtpVerifyForm.controls['sportScientistSignUpOtp'].reset();
      this.isOtpPopupOpen = false;
    }).catch((y:any)=>{
      this.sportScientistSignUpOtpVerifyForm.controls['sportScientistSignUpOtp'].reset();
      this.isOtpPopupOpen = false;
    })   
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

  sportScientistOtpVerifyFormSubmit(){
    if(this.sportScientistSignUpOtpVerifyForm.valid){
      this.mainLoader = true;
      this.registrationService.ConfirmRegisterationOtp(this.OtpIdResponse,this.sportScientistSignUpOtpVerifyForm.value.sportScientistSignUpOtp).subscribe({
        next:(res:any)=>{
          this.mainLoader = false;
          const responseData = this.encriptionService.decryptionAES(res.data).split("_")
          if(JSON.parse(responseData[0].toLowerCase()) && JSON.parse(responseData[2]) === this.OtpIdResponse){
            this.otpPopupModalRef.close()    
            //'otp verified successFully'
            this.alertService.swalPopSuccessTimer('OTP verified successFully')
            this.router.navigate(['/sport-scientist-signin',{fieldVal:this.encriptionService.encryptionAES(this.sportScientistSignUpMobileNO),Type:this.encriptionService.encryptionAES(this.fieldType)}])
          }else{
            Swal.fire({
              text: "OTP not valid ",
              icon: 'warning',
            }).then((result) => {
              if (result.isConfirmed) {
                this.sportScientistSignUpOtpVerifyForm.controls['sportScientistSignUpOtp'].reset()
              }
            })
          }
        },
        error:()=>{
          this.mainLoader = false;
          console.error('error caught in ConfirmRegisterationOtp')
        }
      })     

    }else{
      this.sportScientistSignUpOtpVerifyForm.markAllAsTouched()
    }
  }

  clearField(field: 'EMAIL' | 'MOBILE') {
    if (field === 'EMAIL' && this.sportScientistSignUpMobileForm.get('sportScientistMobile')?.value)
      this.sportScientistSignUpMobileForm.get('sportScientistEmail')?.setValue(null);
    else if (this.sportScientistSignUpMobileForm.get('sportScientistEmail')?.value)
      this.sportScientistSignUpMobileForm.get('sportScientistMobile')?.setValue(null);
  }
}
