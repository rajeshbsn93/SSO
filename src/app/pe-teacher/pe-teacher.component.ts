import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControlOptions, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoaderComponent } from '../loader/loader.component';
import { MaterialModule } from '../material.module';
import { CommonStateUniversitySearchComponent } from '../standalone-component/common-state-university-search/common-state-university-search.component';
import { ActivatedRoute, Router } from '@angular/router';
import { AadhaarRegistrationService } from '../services/aadhaar-registration.service';
import { AlertService } from '../services/alert.service';
import { EncryptionService } from '../services/encryption.service';
import { ConfirmedValidatorNew } from '../forgot-password/confirmedValidator';
import { RegistrationService } from '../services/registration.service';
import { EMPTY, first, forkJoin, Subject, switchMap, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import Swal from 'sweetalert2';
import { AuthenticationService } from '../services/authentication.service';
import { AppId } from '../models/app-id.model';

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
  selector: 'app-pe-teacher',
  templateUrl: './pe-teacher.component.html',
  styleUrls: ['./pe-teacher.component.css'],
  standalone:true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  providers:[
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ]
})
export class PeTeacherComponent implements OnInit, OnDestroy {
  aadhaarToken: any
  profilePicUrl: string | null = null;
  generateNsrsIdForm!:FormGroup;
  get f() {
    return this.generateNsrsIdForm.controls;
  }
  passwordPattern: string = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*]).{8,}$";
  hidePassword:boolean = true;
  hideConfirmPassword:boolean = true;
  loader:boolean = false;
  unsubscribe:Subject<any> = new Subject();
  stateList:any;
  DistrictListonState:any;
  staticFileURl:any=environment.fileUrl;
  appId: AppId | null = null;
  constructor(
     private route: ActivatedRoute,
     private aadhaarRegistrationService: AadhaarRegistrationService,
     private _fb:FormBuilder,
     private _alertService: AlertService, 
     private encryptionService: EncryptionService,
     private datePipe: DatePipe,
     private _registrationService:RegistrationService,
     private _authenticationService: AuthenticationService,
      private _router: Router,
  ) { }

  ngOnInit() {
    this.appId = this._authenticationService.appId as AppId;
    this.generateNsrsIdForm = this._fb.group({
      img_path: [null, Validators.required],
      full_name:['', Validators.required],
      dob:['', Validators.required],
      gender:['', Validators.required],
      email:['', [Validators.required, Validators.email]],
      mobile:['',  [Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")]],
      highest_degree:['', Validators.required],
      document:['', Validators.required],
      password: ['', Validators.compose([Validators.required, Validators.pattern(this.passwordPattern)])],
      confirmPassword: ['', Validators.compose([Validators.required, Validators.pattern(this.passwordPattern)])],
      currentlyEmployed:['', Validators.required],
      schoolEmployed:['', Validators.required],
      stateId:[''],
      districtId:[''],
    }, {
          validator: ConfirmedValidatorNew('password', 'confirmPassword')
        } as AbstractControlOptions
    )
    this.getStateListForIndia();
    this.aadhaarToken = this.route.snapshot.queryParamMap.get('code');
    if (this.aadhaarToken) {
      this.registrationWithAadhaar(this.aadhaarToken)
    }
  }

  registrationWithAadhaar(token: string) {
    this.aadhaarRegistrationService.get_User_Aadhar_Detail(token).subscribe({
      next: (response: any) => {
        console.log('res98765', response);

        if (response.length) this.setFormControlValuesAadhaar(response)
      },
      error: (err) => {
        console.error(err)
      }
    })
  }
  setFormControlValuesAadhaar(response: any[]) {
    if (!response?.length) return;
    const { aadharDob, aadharGender, aadharImage, aadharName, mobileno } = response[0];
    this.profilePicUrl = aadharImage ? `data:image/jpeg;base64,${aadharImage}` : null;
    // this.hideProfileUpload = aadharImage ? true : false
    const formattedDob = aadharDob ? aadharDob.split('-').reverse().join('-') : null;
    
    if (mobileno != null || mobileno != '') {      
      this.generateNsrsIdForm.patchValue({
        full_name: aadharName,
        dob: formattedDob,
        gender: aadharGender,
        img_path: aadharImage,
        mobile: mobileno
      });
      ['full_name', 'dob', 'gender', 'mobile'].forEach(control =>
        this.generateNsrsIdForm.get(control)?.disable()
      );

    } else {
      this.generateNsrsIdForm.patchValue({
        full_name: aadharName,
        dob: formattedDob,
        gender: aadharGender,
        img_path: aadharImage,       
      });
      ['full_name', 'dob', 'gender'].forEach(control =>
        this.generateNsrsIdForm.get(control)?.disable()
      )
    }
  }
  getStateListForIndia(){
    this.loader=true
    this._registrationService.stateListOnCountry(1).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.loader=false
        this.stateList=res
      },
      error:()=>{
        this.loader=false
      }
    })
  }

  getDistrictListOnState(stateId:any){
    this.loader=true
    this._registrationService.districtList(stateId).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.loader=false
        this.DistrictListonState=res
      },
      error:()=>{
        this.loader=false
      }
    })
  }
  documentToUploadFileUpload(files:any){
    if(!files.length) return
    if(['jpg', 'jpeg', 'png'].includes(this.verifyDocumentFileExtension(files[0]))){
      if(files[0].size < 5242880){
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", `documents/PETeacher`);
        formData.append("uploadType","1");
        let imageUploadUrl:string
        this.loader=true
        this._registrationService.uploadFile(formData).pipe(takeUntil(this.unsubscribe)).subscribe({
          next:(response:any)=>{
            this.loader=false
            if (response.isUploaded) {
              this._alertService.swalPopSuccess('File Uploaded');
              imageUploadUrl = response.filedataList[0].filePath;
              this.generateNsrsIdForm.get('document')?.setValue(imageUploadUrl)
            } else {
              // this.profilePicUrl=''
              this._alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error:()=>{
            this.loader=false
          }
        })
      }else{
        this._alertService.swalPopError('File Size must be less than 5mb.')
      }
    }else{
      this._alertService.swalPopError('File Format Not Supported.')
    }
  }
  verifyDocumentFileExtension(file:any){
    var fileIndex = file.name.lastIndexOf(".") + 1;
    var fileExtension = file.name.substr(fileIndex, file.name.length).toLowerCase();
    return fileExtension;
  }
  changeCurrentlyEmployed(value: number) {
    const schoolEmployed = this.generateNsrsIdForm.get('schoolEmployed');
    const stateId = this.generateNsrsIdForm.get('stateId');
    const districtId = this.generateNsrsIdForm.get('districtId');

    if (value == 1) {
      schoolEmployed?.setValidators([Validators.required]);
      stateId?.setValidators([Validators.required]);
      districtId?.setValidators([Validators.required]);
    } else {
      schoolEmployed?.clearValidators();
      stateId?.clearValidators();
      districtId?.clearValidators();

      schoolEmployed?.reset();
      stateId?.reset();
      districtId?.reset();
    }

    schoolEmployed?.updateValueAndValidity();
    stateId?.updateValueAndValidity();
    districtId?.updateValueAndValidity();
  }
  generateNsrsId() {
      // const payload = {
      //     name: this.generateNsrsIdForm.get('full_name')?.getRawValue(),
      //     email: this.generateNsrsIdForm.get('email')?.getRawValue(),
      //     enc_email: "",
      //     mobile: this.generateNsrsIdForm.get('mobile')?.getRawValue(),
      //     gender: this.generateNsrsIdForm.get('gender')?.getRawValue(),
      //     dateOfBirth: this.datePipe.transform(this.generateNsrsIdForm.get('dob')?.getRawValue(), 'yyyy-MM-dd'),
      //     password: this.encryptionService.encryptionAES(this.generateNsrsIdForm.get('password')?.getRawValue()),
      //     sportId: 0,
      //     profile_image: this.generateNsrsIdForm.get('img_path')?.getRawValue(),
      //     aadhar_token: this.aadhaarToken,
      //     currently_employed: this.generateNsrsIdForm.get('currentlyEmployed')?.getRawValue() ? true : false,
      //     school_employed: this.generateNsrsIdForm.get('currentlyEmployed')?.value== 1 ? this.generateNsrsIdForm.get('schoolEmployed')?.getRawValue() : '',
      //     school_district: this.generateNsrsIdForm.get('currentlyEmployed')?.value== 1 ? this.generateNsrsIdForm.get('districtId')?.getRawValue() : 0,
      //     school_state: this.generateNsrsIdForm.get('currentlyEmployed')?.value== 1 ? this.generateNsrsIdForm.get('stateId')?.getRawValue() : 0,
      //     qualification: this.generateNsrsIdForm.get('highest_degree')?.getRawValue(),
      //     qualification_docpath: this.generateNsrsIdForm.get('document')?.getRawValue(),
      //   }
     const isEmployed = this.generateNsrsIdForm.get('currentlyEmployed')?.value == 1;

    const payload = {
      name: this.generateNsrsIdForm.get('full_name')?.getRawValue(),
      email: this.generateNsrsIdForm.get('email')?.getRawValue(),
      enc_email: "",
      mobile: this.generateNsrsIdForm.get('mobile')?.getRawValue(),
      gender: this.generateNsrsIdForm.get('gender')?.getRawValue(),
      dateOfBirth: this.datePipe.transform(
        this.generateNsrsIdForm.get('dob')?.getRawValue(),
        'yyyy-MM-dd'
      ),
      password: this.encryptionService.encryptionAES(
        this.generateNsrsIdForm.get('password')?.getRawValue()
      ),
      sportId: 0,
      profile_image: this.generateNsrsIdForm.get('img_path')?.getRawValue(),
      aadhar_token: this.aadhaarToken,

      currently_employed: isEmployed,

      school_employed: isEmployed
        ? this.generateNsrsIdForm.get('schoolEmployed')?.getRawValue()
        : "",

      school_district: isEmployed
        ? this.generateNsrsIdForm.get('districtId')?.getRawValue()
        : 0,

      school_state: isEmployed
        ? this.generateNsrsIdForm.get('stateId')?.getRawValue()
        : 0,

      qualification: this.generateNsrsIdForm.get('highest_degree')?.getRawValue(),
      qualification_docpath: this.generateNsrsIdForm.get('document')?.getRawValue(),
    };
      if (this.generateNsrsIdForm.valid) {
        this.loader = true;
        forkJoin([
          this._registrationService.isAlreadyRegistered(this.generateNsrsIdForm.controls['email']?.value, '2'),
          this._registrationService.isAlreadyRegistered(this.generateNsrsIdForm.controls['mobile']?.getRawValue(), '1')
        ]).pipe(
          first(),
          switchMap(([isEmailDuplicate, isPhoneDuplicate]: [boolean, boolean]) => {
            // if (isEmailDuplicate || isPhoneDuplicate) {
            if (isEmailDuplicate) {
              this.loader = false;
              this._alertService.swalPopError(`
                ${
                // isEmailDuplicate && isPhoneDuplicate 
                // ? 'Email and Phone Number' 
                // : isEmailDuplicate 
                //   ? 'Email' 
                //   : 'Phone Number'
                'Email'
                // } ${isEmailDuplicate && isPhoneDuplicate ? 'are' : 'is'} already registered!`);
                } is already registered!`);
  
              return EMPTY;
            }
  
            return this._registrationService.PETRegisteration(payload);
          }))
          .subscribe({
            next: (res) => {
              this.loader = false
              if (res) {
                Swal.fire({
                  confirmButtonText: 'Click here to continue',
                  customClass: {
                    container: 'swal2-htmlcontainer-athletesignin',
                    htmlContainer: 'htmlcontainer-athletesignin',
                    popup: 'swal2-show-athletesignin',
                    confirmButton: 'btn btn-primary btn-blue'
                  },
                  buttonsStyling: false,
                  allowOutsideClick: false,
                  allowEscapeKey: false,
                  html: '<h3>NSRS ID Generated</h3>' +
                    '<p>Notification has been sent to your registered email id and Mobile Number. You can Login using your email id or NSRSID and selected Password</p>' +
                    `<p class="mb-0">
                <table>
                <tr>
                <td><strong>User Name :</strong></td>
                <td>${this.generateNsrsIdForm.get('email')?.getRawValue()}</td>
                </tr>
                <tr>
                <td><strong>NSRS ID (Identification Number) : </strong></td>
                <td>${res}</td>
                </tr>
                </table
                </p>`
                }).then(resultthen => {
                  if (resultthen.isConfirmed) {
                    this.loader = true
                    localStorage.clear()
                    this._authenticationService.login(
                      res, this.encryptionService.encryptionAES(Date.now() + '\'' + this.generateNsrsIdForm.get('password')?.getRawValue()), 'username'
                    ).subscribe({
                      next: data => {
                        this.loader = false
                        if (data.length == 1 && data[0].isPasswordValidated == false) {
                          this._alertService.swalPopErrorTimer("You have entered wrong Password")
                          setInterval(() => {
                            window.location.reload();
                          }, 1500)
                        } else if (data.length == 0) {
                          this._alertService.swalPopErrorTimer("You have entered wrong Username")
                          setInterval(() => {
                            window.location.reload();
                          }, 1500)
                        } else if (data.length == 1 && data[0].isPasswordValidated == true) {
                          localStorage.clear()
                          localStorage.setItem('token', JSON.stringify(data[0].token));
                          localStorage.setItem('loginUserdata', JSON.stringify(data));
                          this.loader = true;
                          this._authenticationService.generateSessionData(data[0].role_id, data[0].user_id).subscribe({
                            next: (res: any) => {
                              this.loader = false;
                              localStorage.setItem('sessiondata', JSON.stringify(res));
                              // this.router.navigate(['/sdo-dashboard'])
                              this._authenticationService.openWindow(res.sessionId);
                            },
                            error: () => {
                              this.loader = false;
                              this._alertService.swalPopError('Something went wrong! Please try again.');
                              console.error('error caught in generateSessionData');
                            }
                          })
                        } else if (data.length > 1) {
                          Swal.fire({
                            confirmButtonText: 'Login',
                            customClass: {
                              confirmButton: 'btn btn-primary btn-blue'
                            },
                            position: 'center',
                            icon: 'success',
                            text: 'Registration Successful',
                            showConfirmButton: true,
                            buttonsStyling: false,
                            allowOutsideClick: false,
                            allowEscapeKey: false,
                          }).then(() => this._router.navigate(['/login'], { queryParams: { appId: this.appId } }))
                            .catch(() => this._router.navigate(['/login'], { queryParams: { appId: this.appId } }))
                        }
                      },
                      error: () => {
                        this.loader = false;
                        this._alertService.swalPopError('Something went wrong! Please try again.');
                        console.error('error caught in Login');
                      }
                    })
  
                    //this.router.navigate(['/athlete-dashboard'])
                  }
                })
              } else { }
            },
            error: () => {
              this.loader = false
              console.error('error caught in getting PET Registeration');
              this._alertService.swalPopError('Something went wrong! Please try again.');
            }
          })
      } else {
        this.generateNsrsIdForm.markAllAsTouched()
      }
    }
    ngOnDestroy(): void {
      this.unsubscribe.complete();
      this.unsubscribe.unsubscribe();
    }

}
