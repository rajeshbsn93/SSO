import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatDatepicker } from '@angular/material/datepicker';
import { Moment } from 'moment';
import Swal from 'sweetalert2';
import {ConfirmedValidatorNew } from '../../forgot-password/confirmedValidator';
import { CommonModule } from '@angular/common';
import { MaterialModule } from 'src/app/material.module';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, first, forkJoin, map, Observable, Subject, switchMap, takeUntil } from 'rxjs';
import { RegistrationService } from 'src/app/services/registration.service';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { AlertService } from 'src/app/services/alert.service';
import { EncryptionService } from 'src/app/services/encryption.service';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { environment } from 'src/environments/environment';
import { AppId } from 'src/app/models/app-id.model';
import { LoaderComponent } from 'src/app/loader/loader.component';
import { HttpErrorResponse } from '@angular/common/http';

export const FORMAT = {
  parse: {
      dateInput: 'YYYY',
  },
  display: {
      dateInput: 'YYYY',
      monthYearLabel: 'YYYY',
      dateA11yLabel: 'LL',
      monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-academy-signin',
  templateUrl: './academy-signin.component.html',
  styleUrls: ['./academy-signin.component.scss'],
  standalone:true,
  imports:[CommonModule, ReactiveFormsModule, MaterialModule, LoaderComponent],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: FORMAT }]
})

export class AcademySigninComponent implements OnInit {
  passwordhide:Boolean=true;
  confirmPasswordhide:Boolean=true;
  generateNsrsIdForm!:FormGroup;
  yearOfEstablishment:any
  passwordPattern:string = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*]).{8,}$";
  stateList:any;
  filteredStateList$!: Observable<any>;
  subject:Subject<any> = new Subject();
  loader:boolean = false;
  unSubscribeSubject:Subject<any> = new Subject();
  mulUserData:any=[];
  SportList$:Observable<any>  = new Observable()
  SportListData:any
  // maxDate = new Date(2023, 0, 1);
  maxDate = new Date((new Date().getFullYear()), 11, 31);
  today = new Date();
  urlfieldData:any
  urlTypeData:any;
  mobileFieldDisabled:boolean = false
  emailFieldDisabled:boolean = false;
  loginOtpData:any;
  mulUserCheck:boolean=false;
  otpDataVerify:any;
  appId: AppId | null = null;

  constructor(private formBuilder:FormBuilder,private router:Router,private registrationService:RegistrationService,
    private authenticationService:AuthenticationService,private alertService:AlertService,private encryptionService:EncryptionService,
    private route:ActivatedRoute) { }

  ngOnInit() {
    this.appId = this.authenticationService.appId as AppId;
    this.generateNsrsIdForm=this.formBuilder.group({
      nameofAcademy:['',[Validators.required]],
      academyEmail:['',[Validators.required,Validators.email]],
      academyPhoneNo:['',[Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")]],
      academyState:['',[Validators.required, this.stateValidator.bind(this)]],
      academyYearofEstablish:['',[Validators.required]],      
      password:['',Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
      confirmPassword:['',Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
      academyDiscipline:this.academyDiscipline,
      //entity:['',[Validators.required]],
      //category:['',[Validators.required]],
      // academyType:['']
    },{
      validator:ConfirmedValidatorNew('password', 'confirmPassword')
    })  
    
    this.registrationService.StateList().pipe(first()).subscribe((response) => {
      this.stateList = response;
      this.generateNsrsIdForm.get('academyState')?.updateValueAndValidity();
    });

    this.getSportList();
    this.urlfieldData = this.encryptionService.decryptionAES(this.route.snapshot.paramMap.get('fieldVal'));
    this.urlTypeData = this.encryptionService.decryptionAES(this.route.snapshot.paramMap.get('Type'));
    if(this.urlTypeData == 1){
      this.mobileFieldDisabled = true
      this.generateNsrsIdForm.controls['academyPhoneNo'].setValue(this.urlfieldData)
    }else{
      this.generateNsrsIdForm.controls['academyEmail'].setValue(this.urlfieldData)
      this.emailFieldDisabled = true
    }

    this.filteredStateList$ = this.generateNsrsIdForm.get('academyState')!.valueChanges.pipe(map(value => this._stateFilter(value || '')));
  }

  getSportList(){
   this.SportList$ = this.registrationService.SportList().pipe(takeUntil(this.subject),map(res=>{
    //console.log(res)
    this.SportListData = res;
    return true
  }))
  
  }

  academyDiscipline = new FormControl('',[Validators.required]);
  
  get f(){
    return this.generateNsrsIdForm.controls;
  }

  handleYearSelected(event:Moment,yearEstablish: MatDatepicker<Moment>) {
    // console.log(event.toDate().getFullYear())
    this.yearOfEstablishment = event.toDate().getFullYear()
    this.generateNsrsIdForm.controls['academyYearofEstablish'].setValue(event)
    if (yearEstablish.opened) {
      yearEstablish.close();
    }
  }
  
  generateNsrsId(){
    let name = this.generateNsrsIdForm.value.nameofAcademy
    let email = this.generateNsrsIdForm.value.academyEmail
    let mobile = this.generateNsrsIdForm.value.academyPhoneNo
    let stateId = this.stateList.filter((item: any) => item.state_name === this.generateNsrsIdForm.value.academyState)?.[0]?.state_id || null;
    let EstablishmentYear = this.yearOfEstablishment
    let password = this.generateNsrsIdForm.value.password
    let sportId = (this.generateNsrsIdForm.value.academyDiscipline).toString()
    if(this.generateNsrsIdForm.valid){
      this.loader = true;
      forkJoin([  
        this.registrationService.isAlreadyRegistered(this.generateNsrsIdForm.controls['academyEmail']?.value, '2'),
        this.registrationService.isAlreadyRegistered(this.generateNsrsIdForm.controls['academyPhoneNo']?.value, '1')
      ]).pipe(
        first(),
        switchMap(([isEmailDuplicate, isPhoneDuplicate]: [boolean, boolean]) => {
          if (isEmailDuplicate || isPhoneDuplicate) {
            this.loader = false;
            this.alertService.swalPopError(`
              ${
                isEmailDuplicate && isPhoneDuplicate 
                ? 'Email and Phone Number' 
                : isEmailDuplicate 
                  ? 'Email' 
                  : 'Phone Number'
              } ${isEmailDuplicate && isPhoneDuplicate ? 'are' : 'is'} already registered!`);

            return EMPTY;
          }

          return this.registrationService.AcademyRegistration(
            name,email,mobile,stateId,
            EstablishmentYear,
            this.encryptionService.encryptionAES(password),sportId
          )
      }))
      .subscribe({
        next:(res: any)=>{
          this.loader = false
          if(res){
            Swal.fire({
              confirmButtonText:'Click here to continue',
              customClass:{
                container: 'swal2-htmlcontainer-academysignin',
                htmlContainer: 'htmlcontainer-academysignin',
                popup: 'swal2-show-academysignin',
                confirmButton: 'btn btn-primary btn-blue'
              },
              buttonsStyling: false,
              allowOutsideClick: false,
              allowEscapeKey: false,
              html:'<h3>NSRS ID Generated</h3>' +
              '<p>Notification has been sent to your registered email id and Mobile Number. You can Login using your email id or NSRSID and selected Password</p>' +
              `<p class="mb-0">
              <table>
              <tr>
              <td><strong>User Name :</strong></td>
              <td>${email}</td>
              </tr>
              <tr>
              <td><strong>NSRS ID (Identification Number) : </strong></td>
              <td>${res}</td>
              </tr>
              </table
              </p>`
            }).then(resultthen=>{
              if(resultthen.isConfirmed){
                this.loader = true
                  localStorage.clear()
                    this.authenticationService.login(
                    res,this.encryptionService.encryptionAES(Date.now()+'\''+password),'username'
                    ).subscribe({
                      next:data=>{
                      this.loader = false
                      if(data.length == 1 && data[0].isPasswordValidated == false){
                        this.alertService.swalPopErrorTimer("You have entered wrong Password")
                        setInterval(()=>{
                          window.location.reload();
                        },1500)
                      }else if(data.length == 0){
                        this.alertService.swalPopErrorTimer("You have entered wrong Username")
                        setInterval(()=>{
                          window.location.reload();
                        },1500)
                      }else if(data.length == 1 && data[0].isPasswordValidated == true){
                        localStorage.clear()
                        localStorage.setItem('token', JSON.stringify(data[0].token));
                        localStorage.setItem('loginUserdata', JSON.stringify(data));
                        this.loader = true
                        this.authenticationService.generateSessionData(data[0].role_id,data[0].user_id).subscribe({
                          next:(res:any)=>{
                            this.loader = false
                            localStorage.setItem('sessiondata', JSON.stringify(res));
                            // this.router.navigate(['/sdo-dashboard'])
                            this.authenticationService.openWindow(res.sessionId);
                          },
                          error:()=>{
                              this.loader = false;
                              this.alertService.swalPopError('Something went wrong! Please try again.');
                              console.error('error caught in generateSessionData');
                            }
                          })
                      } else if (data.length > 1) {
                        Swal.fire({
                          confirmButtonText:'Login',
                          customClass:{
                            confirmButton: 'btn btn-primary btn-blue'
                          },
                          position: 'center',
                          icon: 'success',
                          text: 'Registration Successful',
                          showConfirmButton: true,
                          buttonsStyling: false,
                          allowOutsideClick: false,
                          allowEscapeKey: false,
                        }).then(() => this.router.navigate(['/login'], {queryParams: {appId: this.appId}}))
                          .catch(() => this.router.navigate(['/login'], {queryParams: {appId: this.appId}}))
                      }
                    },
                    error:()=>{
                      this.loader = false;
                      this.alertService.swalPopError('Something went wrong! Please try again.');
                      console.error('error caught in Login');
                    }
                  })

                //this.router.navigate(['/academy-dashboard'])
              }        
            })
          }else{}
        },
        error:()=>{
          this.loader = false
          console.error('error caught in getting AcademyRegisteration')
          this.alertService.swalPopError('Something went wrong! Please try again.');
        }
      })      
    }else{
      this.generateNsrsIdForm.markAllAsTouched()
    }
  }

  private _stateFilter(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.stateList.filter((item: any) => item.state_name.toLowerCase().includes(filterValue));
  }

  private stateValidator(control: AbstractControl): ValidationErrors | null {
    return control.value && !this.stateList.some((item: any) => item.state_name === control.value)
    ? {state: true}
    : null;
  }

  ngOnDestroy(){
    this.subject.unsubscribe()
  }
}


