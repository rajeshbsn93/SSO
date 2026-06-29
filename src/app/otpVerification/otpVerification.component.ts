import { Component,EventEmitter,Inject, OnInit, Output } from '@angular/core';
import { MaterialModule } from '../material.module';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AlertService } from '../services/alert.service';
import { AuthenticationService } from '../services/authentication.service';
import { Subject, interval, takeUntil } from 'rxjs';
import { LoaderComponent } from '../loader/loader.component';
import { RegistrationService } from '../services/registration.service';
import { EncryptionService } from '../services/encryption.service';

@Component({
  selector: 'app-otpVerification',
  templateUrl: './otpVerification.component.html',
  styleUrls: ['./otpVerification.component.scss'],
  standalone:true,
  imports:[CommonModule,MaterialModule,ReactiveFormsModule,MatDialogModule,LoaderComponent]
})
export class OtpVerificationComponent implements OnInit {

  otpVerifyForm!:FormGroup
  loaderMain:Boolean=false
  otpDataVerify:any
  resendOtpButton:boolean=false;
  counter:any;

  unSubscribeSubject:Subject<any> = new Subject();

  interval$:any;
  otpId:any

  @Output() popuClose = new EventEmitter<boolean>();


  constructor(private _formBuilder:FormBuilder,@Inject(MAT_DIALOG_DATA) public dataFromRegistration:any,
    private _registrationService:RegistrationService,private _alertService:AlertService,public _dialog: MatDialog,
    private _encryptionService:EncryptionService
  ) { }

  ngOnInit() {
    // console.log(this.dataFromRegistration)
    // this.generateOtp()
    this.startCounter()
    this.otpVerifyForm=this._formBuilder.group({
      otp:['']
    })
  }

  // generateOtp(){
  //   this._registrationService.generateRegistrationOtp(this.dataFromRegistration.data,this.dataFromRegistration.type).pipe(takeUntil(this.unSubscribeSubject)).subscribe({
  //     next:(res:any)=>{
  //       console.log(res)
  //       if(res>0){
  //         this.otpId=res
  //       }else{
  //         this._alertService.swalPopError('Invalid Number!')
  //       }
  //     }
  //   })
  // }


  otpVerify(){
    // console.log(this.otpVerifyForm.value)
    if(this.otpVerifyForm.invalid){
      this.otpVerifyForm.markAllAsTouched()
      return
    }
    this.loaderMain=true
    this._registrationService.confirmRegistrationOtp(this.dataFromRegistration.res,this.otpVerifyForm.get('otp')?.value).pipe(takeUntil(this.unSubscribeSubject)).subscribe({
      next:(res:any)=>{
        this.loaderMain=false
        // console.log(res)
        const responseData = this._encryptionService.decryptionAES(res.data).split("_")
        if(JSON.parse(responseData[0].toLowerCase()) && this.dataFromRegistration.res === JSON.parse(responseData[2])){
          this._dialog.closeAll()
          this.popuClose.emit(true)
        }else{
          this._alertService.swalPopError('Invalid OTP.')
        }
      },error:()=>{
        this.loaderMain=false
        this._alertService.swalPopError('Something went wrong!')
      }
    })
    
  }

  resendOtp(){
    this.startCounter()
    this.loaderMain=true
    this._registrationService.generateRegistrationOtp(this.dataFromRegistration.data,'1').pipe(takeUntil(this.unSubscribeSubject)).subscribe({
      next:(res:any)=>{
        this.loaderMain=false
        if(res>0){
          this.dataFromRegistration.res=res
          this._alertService.swalPopSuccess('Otp Sent Successfully.')
        }else{
          this._alertService.swalPopError('Invalid Credential!')
        }
      },error:()=>{
        this.loaderMain=false
      }
    })
  }

  startCounter(){
    this.counter=60;
    this.resendOtpButton=false;
    this.interval$=interval(1000)
    .subscribe({
      next:(val:any)=>{
        this.counter--;
        if(this.counter==0){
          this.resendOtpButton=true;
          this.stopCounter();
        }
      }
    })
  }

  stopCounter(){
    this.interval$.unsubscribe();
  }

  ngOnDestroy(): void {
    this.unSubscribeSubject.unsubscribe();
  }

}
