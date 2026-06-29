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
  selector: 'app-coach-signup',
  templateUrl: './coach-signup.component.html',
  styleUrls: ['./coach-signup.component.scss']
})
export class CoachSignupComponent implements OnInit {

  @ViewChild('otpContent') otpPopup:any;
  otpPopupModalRef:any;
  counter:number=60;
  interval$:any;
  coachSignUpMobileForm!:FormGroup
  coachSignUpOtpVerifyForm!:FormGroup
  resendOtpButton:boolean=false
  coachSignUpMobileNO:any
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
    this.coachSignUpMobileForm=this.formBuilder.group({
      coachEmail:['',[Validators.required,Validators.email]],
      coachMobile:['',[Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"),Validators.maxLength(10)]],
    })

    this.coachSignUpOtpVerifyForm=this.formBuilder.group({
      coachSignUpOtp:['',[Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{4,6}$")]]
    })
  }

  get coachMobile() {
    return this.coachSignUpMobileForm.get('coachMobile');
  }

  coachSignUpMobile(){
    let oldOtpId =0;
    if(this.coachSignUpMobileForm.value.coachEmail!=null && this.coachSignUpMobileForm.controls["coachEmail"].valid){
      // this.mainLoader=true
      this.coachSignUpMobileNO=this.coachSignUpMobileForm.value.coachEmail
      this.fieldType = 2
      this.signupcoach(oldOtpId,this.coachSignUpMobileForm.value.coachEmail,this.fieldType)
      
    }else if(this.coachSignUpMobileForm.value.coachMobile!=null && this.coachSignUpMobileForm.controls["coachMobile"].valid){
      this.coachSignUpMobileForm.controls["coachEmail"].clearValidators()
      this.coachSignUpMobileNO=this.coachSignUpMobileForm.value.coachMobile;
      this.fieldType = 1
      this.signupcoach(oldOtpId,this.coachSignUpMobileForm.value.coachMobile,this.fieldType)

    } else {
      this.coachSignUpMobileForm.markAllAsTouched();
    }
  }

  signupcoach(oldOtpId:number,field:any,fieldType:any){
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
      this.coachSignUpOtpVerifyForm.controls['coachSignUpOtp'].reset();
      this.isOtpPopupOpen = false;
    }).catch((y:any)=>{
      this.coachSignUpOtpVerifyForm.controls['coachSignUpOtp'].reset();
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

  coachOtpVerifyFormSubmit(){
    if(this.coachSignUpOtpVerifyForm.valid){
      this.mainLoader = true;
      this.registrationService.ConfirmRegisterationOtp(this.OtpIdResponse,this.coachSignUpOtpVerifyForm.value.coachSignUpOtp).subscribe({
        next:(res:any)=>{
          this.mainLoader = false;
          const responseData = this.encriptionService.decryptionAES(res.data).split("_")
          if(JSON.parse(responseData[0].toLowerCase()) && JSON.parse(responseData[2]) === this.OtpIdResponse){
            this.otpPopupModalRef.close()    
            //'otp verified successFully'
            this.alertService.swalPopSuccessTimer('OTP verified successFully')
            this.router.navigate(['/coach-signin',{fieldVal:this.encriptionService.encryptionAES(this.coachSignUpMobileNO),Type:this.encriptionService.encryptionAES(this.fieldType)}])
          }else{
            Swal.fire({
              text: "OTP not valid ",
              icon: 'warning',
            }).then((result) => {
              if (result.isConfirmed) {
                this.coachSignUpOtpVerifyForm.controls['coachSignUpOtp'].reset()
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
      this.coachSignUpOtpVerifyForm.markAllAsTouched()
    }
  }

  clearField(field: 'EMAIL' | 'MOBILE') {
    if (field === 'EMAIL' && this.coachSignUpMobileForm.get('coachMobile')?.value)
      this.coachSignUpMobileForm.get('coachEmail')?.setValue(null);
    else if (this.coachSignUpMobileForm.get('coachEmail')?.value)
      this.coachSignUpMobileForm.get('coachMobile')?.setValue(null);
  }
}
