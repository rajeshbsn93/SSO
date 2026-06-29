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
  selector: 'app-academy-signup',
  templateUrl: './academy-signup.component.html',
  styleUrls: ['./academy-signup.component.scss']
})
export class AcademySignupComponent implements OnInit {

  @ViewChild('otpContent') otpPopup:any;
  otpPopupModalRef:any;
  counter:number=60;
  interval$:any;
  academySignUpMobileForm!:FormGroup
  academySignUpOtpVerifyForm!:FormGroup
  resendOtpButton:boolean=false
  academySignUpMobileNO:any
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
    this.academySignUpMobileForm=this.formBuilder.group({
      academyEmail:['',[Validators.required,Validators.email]],
      academyMobile:['',[Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"),Validators.maxLength(10)]],
    })

    this.academySignUpOtpVerifyForm=this.formBuilder.group({
      academySignUpOtp:['',[Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{4,6}$")]]
    })
  }

  get academyMobile() {
    return this.academySignUpMobileForm.get('academyMobile');
  }

  academySignUpMobile(){
    let oldOtpId =0;
    if(this.academySignUpMobileForm.value.academyEmail!=null && this.academySignUpMobileForm.controls["academyEmail"].valid){
      // this.mainLoader=true
      this.academySignUpMobileNO=this.academySignUpMobileForm.value.academyEmail
      this.fieldType = 2
      this.signupAcademy(oldOtpId,this.academySignUpMobileForm.value.academyEmail,this.fieldType)
      
    }else if(this.academySignUpMobileForm.value.academyMobile!=null && this.academySignUpMobileForm.controls["academyMobile"].valid){
      this.academySignUpMobileForm.controls["academyEmail"].clearValidators()
      this.academySignUpMobileNO=this.academySignUpMobileForm.value.academyMobile;
      this.fieldType = 1
      this.signupAcademy(oldOtpId,this.academySignUpMobileForm.value.academyMobile,this.fieldType)

    } else {
      this.academySignUpMobileForm.markAllAsTouched();
    }
  }

  signupAcademy(oldOtpId:number,field:any,fieldType:any){
    this.mainLoader = true
    this.registrationService.SignUp(oldOtpId,field,fieldType).subscribe({
      next:(res: any)=>{
        //console.log(res)
        this.OtpIdResponse = res
        this.mainLoader = false;
        if(res>0){
          if (!this.isOtpPopupOpen) this.sendOtpPopUp();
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
    this.otpPopupModalRef =  this.modalService.open(this.otpPopup, { size: 'md',centered: true, backdrop: 'static',keyboard: false });
    this.isOtpPopupOpen = true;
    this.startCounter();  
    this.otpPopupModalRef.result.then((x:any)=>{
      this.academySignUpOtpVerifyForm.controls['academySignUpOtp'].reset();
      this.isOtpPopupOpen = false;
    }).catch((y:any)=>{
      this.academySignUpOtpVerifyForm.controls['academySignUpOtp'].reset();
      this.isOtpPopupOpen = false;
    })   
  }

  startCounter(){
    this.counter=60;
    this.resendOtpButton=false;
    this.interval$=interval(1000)
    .subscribe(val=>{
      this.counter--;
      if(this.counter==0){
        this.resendOtpButton=true;
        this.stopCounter();
      }
    });
  }

  stopCounter(){
    this.interval$.unsubscribe();
    // this.counter=0;
  }

  academyOtpVerifyFormSubmit(){
    if(this.academySignUpOtpVerifyForm.valid){
      this.mainLoader = true;
      this.registrationService.ConfirmRegisterationOtp(this.OtpIdResponse,this.academySignUpOtpVerifyForm.value.academySignUpOtp).subscribe({
        next:(res:any)=>{
          this.mainLoader = false;
          const responseData = this.encriptionService.decryptionAES(res.data).split("_")
          if(JSON.parse(responseData[0].toLowerCase()) && JSON.parse(responseData[2]) === this.OtpIdResponse){
            this.otpPopupModalRef.close()    
            //'otp verified successFully'
            this.alertService.swalPopSuccessTimer('OTP verified successFully')
            this.router.navigate(['/academy-signin',{fieldVal:this.encriptionService.encryptionAES(this.academySignUpMobileNO),Type:this.encriptionService.encryptionAES(this.fieldType)}])
          }else{
            Swal.fire({
              text: "OTP not valid ",
              icon: 'warning',
            }).then((result) => {
              if (result.isConfirmed) {
                this.academySignUpOtpVerifyForm.controls['academySignUpOtp'].reset()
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
      this.academySignUpOtpVerifyForm.markAllAsTouched()
    }
  }

  clearField(field: 'EMAIL' | 'MOBILE') {
    if (field === 'EMAIL' && this.academySignUpMobileForm.get('academyMobile')?.value)
      this.academySignUpMobileForm.get('academyEmail')?.setValue(null);
    else if (this.academySignUpMobileForm.get('academyEmail')?.value)
      this.academySignUpMobileForm.get('academyMobile')?.setValue(null);
  }
}
