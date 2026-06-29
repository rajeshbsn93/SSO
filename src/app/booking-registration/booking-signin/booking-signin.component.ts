import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMPTY,
  first,
  forkJoin,
  switchMap,
} from 'rxjs';
import { ConfirmedValidatorNew } from 'src/app/forgot-password/confirmedValidator';
import { LoaderComponent } from 'src/app/loader/loader.component';
import { AppId } from 'src/app/models/app-id.model';
import { AlertService } from 'src/app/services/alert.service';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { EncryptionService } from 'src/app/services/encryption.service';
import { IBookingCategory, IBookingRegistrationPayload, RegistrationService } from 'src/app/services/registration.service';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';

export const FORMAT = {
  parse: {
      dateInput: 'DD-MM-YYYY',
  },
  display: {
      dateInput: 'DD-MM-YYYY',
      monthYearLabel: 'MMM YYYY',
      dateA11yLabel: 'LL',
      monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
  selector: 'app-booking-signin',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    LoaderComponent,
  ],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE]},
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ],
  templateUrl: './booking-signin.component.html',
  styleUrls: ['./booking-signin.component.scss'],
})
export class BookingSigninComponent implements OnInit {
  passwordhide:boolean=true;
  confirmPasswordhide:boolean=true;
  passwordPattern:string = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*]).{8,}$";
  form:FormGroup = this.formBuilder.group({
    category: [null, Validators.required],
    organization_name: [null,[Validators.required]],
    contact_person_name: [null,[Validators.required]],
    email:[null, [Validators.required, Validators.email]],
    contact_no:[null, [Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")]],
    gender:[null, [Validators.required]],
    dob:['', [Validators.required]],      
    password:[null, Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
    confirmPassword:[null, Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
    img_path: [null, Validators.required],
  },{
    validator:ConfirmedValidatorNew('password', 'confirmPassword')
  });
  loader:boolean = true;
  mulUserData:any=[];
  minDate = new Date(1940,0,1);
  currentDate = new Date();
  urlfieldData:any
  urlTypeData:any;
  mobileFieldDisabled:boolean = false
  emailFieldDisabled:boolean = false;
  loginOtpData:any;
  mulUserCheck:boolean=false;
  otpDataVerify:any;
  profilePicUrl: string | null = null;
  categories: IBookingCategory[] = [];
  readonly appId: AppId = AppId.STADIA;
  readonly genderListData:any = [{name: 'Male', value: 'M'}, {name: 'Female', value: 'F'}];
  readonly gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  readonly panCardRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

  constructor(
    private formBuilder:FormBuilder,
    private router:Router,
    private registrationService:RegistrationService,
    private authenticationService:AuthenticationService,
    private alertService:AlertService,
    private encryptionService:EncryptionService,
    private route:ActivatedRoute,
    private datePipe: DatePipe
  ) { }

  ngOnInit() {
    this.authenticationService.appId = this.appId;
    this.urlfieldData = this.encryptionService.decryptionAES(this.route.snapshot.paramMap.get('fieldVal'));
    this.urlTypeData = this.encryptionService.decryptionAES(this.route.snapshot.paramMap.get('Type'));
    if(this.urlTypeData == 1){
      this.mobileFieldDisabled = true
      this.form.controls['contact_no'].setValue(this.urlfieldData)
    }else{
      this.form.controls['email'].setValue(this.urlfieldData)
      this.emailFieldDisabled = true
    }
    this.registrationService.getBookingCategories().pipe(first()).subscribe({
      next: (response: IBookingCategory[]) => {
        this.categories = response;
        this.loader = false;
      },
      error: () => {
        this.loader = false;
        this.alertService.swalPopError('Something went wrong!');
      }
    })
  }

  onCategoryChange(event: MatSelectChange) {
    if (event.value === 121) {
      this.form.get('organization_name')?.setValue(null)
      this.form.get('organization_name')?.clearValidators();
      this.form.get('organization_name')?.updateValueAndValidity();
    } else {
      this.form.get('organization_name')?.setValidators(Validators.required);
      this.form.get('organization_name')?.updateValueAndValidity();
    }
  }

  profilePicFileUpload(files:any){
    if(!files.length) return
    if(['jpg', 'jpeg', 'png'].includes(this.registrationService.verifyDocumentFileExtension(files[0]))){
      if(files[0].size <= 1048576){
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", 'Profile/OBSS_Applicant');
        formData.append("uploadType","1");
        let imageUploadUrl:string
        this.loader=true
        this.registrationService.uploadFile(formData).pipe(first()).subscribe({
          next:(response:any)=>{
            this.loader=false
            if (response.isUploaded) {
              this.alertService.swalPopSuccess('File Uploaded');
              imageUploadUrl = response.filedataList[0].filePath;
              this.form.get('img_path')?.setValue(imageUploadUrl)
              this.profilePicUrl= environment.fileUrl + imageUploadUrl;
            } else {
              this.profilePicUrl=''
              this.alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error:()=>{
            this.loader=false
          }
        })
      }else{
        this.alertService.swalPopError('File Size must be less than 1MB.');
      }
    }else{
      this.alertService.swalPopError('File Format Not Supported.')
    }
  }
  
  generateNsrsId() {
    const payload: IBookingRegistrationPayload = {
      user_name: null,
      role_Id: this.form.value.category,
      organization_name: this.form.value.organization_name || '',
      contact_person_name: this.form.value.contact_person_name,
      gender: this.form.value.gender,
      email: this.form.value.email,
      mobile: this.form.value.contact_no,
      dob: this.datePipe.transform(this.form.value.dob, 'yyyy-MM-dd')!,
      image_path: this.form.value.img_path,
      password: this.encryptionService.encryptionAES(this.form.value.password),
    };
    if(this.form.valid) {
      this.loader = true;
      forkJoin([  
        this.registrationService.isAlreadyRegistered(this.form.controls['email']?.value, '2'),
        this.registrationService.isAlreadyRegistered(this.form.controls['contact_no']?.value, '1')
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

          return this.registrationService.bookingRegistration(payload);
      }))
      .subscribe({
        next:(res)=>{
          this.loader = false
          if(res){
            Swal.fire({
              confirmButtonText:'Click here to continue',
              customClass:{
                container: 'swal2-htmlcontainer-athletesignin',
                htmlContainer: 'htmlcontainer-athletesignin',
                popup: 'swal2-show-athletesignin',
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
              <td>${payload.email}</td>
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
                    res, payload.password,'username'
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
                      }else if(data.length == 1 && data[0].isPasswordValidated == true) {
                        localStorage.clear()
                        localStorage.setItem('token', JSON.stringify(data[0].token));
                        localStorage.setItem('loginUserdata', JSON.stringify(data));
                        this.loader = true
                        this.authenticationService.generateSessionData(data[0].role_id,data[0].user_id).subscribe({
                          next:(res:any)=>{
                            this.loader = false;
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

                //this.router.navigate(['/athlete-dashboard'])
              }        
            })
          }else{}
        },
        error:()=>{
          this.loader = false
          console.error('error caught in getting BookingRegisteration');
          this.alertService.swalPopError('Something went wrong! Please try again.');
        }
      })      
    }else{
      this.form.markAllAsTouched()
    }
  }
}
