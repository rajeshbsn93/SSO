import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import Swal from 'sweetalert2';
import { ConfirmedValidatorNew } from '../../forgot-password/confirmedValidator';
import { CommonModule, DatePipe } from '@angular/common';
import { MaterialModule } from 'src/app/material.module';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMPTY,
  first,
  forkJoin,
  map,
  Observable,
  Subject,
  switchMap,
  takeUntil,
} from 'rxjs';
import { RegistrationService } from 'src/app/services/registration.service';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { AlertService } from 'src/app/services/alert.service';
import { EncryptionService } from 'src/app/services/encryption.service';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
} from '@angular/material/core';
import { AppId } from 'src/app/models/app-id.model';
import { LoaderComponent } from 'src/app/loader/loader.component';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { environment } from 'src/environments/environment';
import { CommonStateUniversitySearchComponent } from 'src/app/standalone-component/common-state-university-search/common-state-university-search.component';
import { AadhaarRegistrationService } from 'src/app/services/aadhaar-registration.service';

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
  selector: 'app-sport-scientist-signin',
  templateUrl: './sport-scientist-signin.component.html',
  styleUrls: ['./sport-scientist-signin.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule, LoaderComponent,CommonStateUniversitySearchComponent],
  providers: [
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE],
    },
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe,
  ],
})
export class SportScientistSigninComponent implements OnInit {
  passwordhide: Boolean = true;
  confirmPasswordhide: Boolean = true;
  generateNsrsIdForm!: FormGroup;
  dob: any;
  passwordPattern: string =
    '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$';
  genderListData: any = [
    { name: 'Male', value: 'M' },
    { name: 'Female', value: 'F' },
  ];
  subject: Subject<any> = new Subject();
  loader: boolean = false;
  unSubscribeSubject: Subject<any> = new Subject();
  mulUserData: any = [];
  SportScienceList$: Observable<any> = this.registrationService
    .SportScienceList()
    .pipe(
      map((response: any) =>
        response.filter((item: any) => !['escort', 'guide runner'].some((name: string) => item.name?.toLowerCase() === name))
      )
    );
  minDate = new Date(1940, 0, 1);
  currentDate = new Date();
  urlfieldData: any;
  urlTypeData: any;
  mobileFieldDisabled: boolean = false;
  emailFieldDisabled: boolean = false;
  loginOtpData: any;
  mulUserCheck: boolean = false;
  otpDataVerify: any;
  appId: AppId | null = null;
  profilePicUrl: string | null = null;
  trackShirtSize:any;
  hideProfileUpload:boolean = false;
  aadhaarToken:any

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private registrationService: RegistrationService,
    private authenticationService: AuthenticationService,
    private alertService: AlertService,
    private encryptionService: EncryptionService,
    private route: ActivatedRoute,
    private datePipe: DatePipe,
    private aadhaarRegistrationService: AadhaarRegistrationService
  ) {}

  ngOnInit() {
    this.getTrackShirtSize();
    this.appId = this.authenticationService.appId as AppId;
    this.generateNsrsIdForm = this.formBuilder.group(
      {
        nameofSportScientist: ['', [Validators.required]],
        sportScientistEmail: ['', [Validators.required, Validators.email]],
        sportScientistPhoneNo: [
          '',
          [
            Validators.required,
            Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$'),
          ],
        ],
        sportScientistGender: ['', [Validators.required]],
        dob: ['', [Validators.required]],
        password: [
          '',
          Validators.compose([
            Validators.required,
            Validators.pattern(this.passwordPattern),
          ]),
        ],
        confirmPassword: [
          '',
          Validators.compose([
            Validators.required,
            Validators.pattern(this.passwordPattern),
          ]),
        ],
        sportScientistDiscipline: this.sportScientistDiscipline,
        img_path: [null, Validators.required],
        gametype_id:['',Validators.required],
        part_state_uni:['',Validators.required],
        tshirt_size:['',Validators.required],
        //entity:['',[Validators.required]],
        //category:['',[Validators.required]],
        // sportScientistType:['']
      },
      {
        validator: ConfirmedValidatorNew('password', 'confirmPassword'),
      }
    );
    this.aadhaarToken = this.route.snapshot.queryParamMap.get('code'); 
      if (!this.aadhaarToken) {
      this.alertService.swalPopWarning1('You are currently accessing an outdated registration page. You will now be redirected to the latest page.'
      ).then((result: any) => {
        if (result.isConfirmed) {
          this.generateNsrsIdForm.disable();
          this.router.navigate(['/registration']);
        }
      });
      return;
    }
    if(this.aadhaarToken){
      this.registrationWithAadhaar(this.aadhaarToken)
    }
    else if(this.route.snapshot.paramMap.get('fieldVal') && this.route.snapshot.paramMap.get('Type')){
      this.urlfieldData = this.encryptionService.decryptionAES(this.route.snapshot.paramMap.get('fieldVal')    );
      this.urlTypeData = this.encryptionService.decryptionAES(this.route.snapshot.paramMap.get('Type'));
      if (this.urlTypeData == 1) {
        if(this.urlfieldData!=null || this.urlfieldData!=''){
          this.mobileFieldDisabled = true;
          this.generateNsrsIdForm.controls['sportScientistPhoneNo'].setValue(this.urlfieldData);
        }
      } else {
        this.generateNsrsIdForm.controls['sportScientistEmail'].setValue(this.urlfieldData);
        this.emailFieldDisabled = true;
      }
    }
    
  }

  registrationWithAadhaar(token:string){
    this.aadhaarRegistrationService.get_User_Aadhar_Detail(token).subscribe({
      next:(response:any)=>{
        if(response.length)this.setFormControlValuesAadhaar(response)        
      },
      error:(err)=>{
        console.error(err)
      }
    })
  }

  setFormControlValuesAadhaar(response:any[]){
    if (!response?.length) return;
    const {aadharDob, aadharGender, aadharImage, aadharName, mobileno} = response[0];
    this.profilePicUrl = aadharImage ? `data:image/jpeg;base64,${aadharImage}` : null;
    this.hideProfileUpload = aadharImage ? true: false
    const formattedDob = aadharDob ? aadharDob.split('-').reverse().join('-') : null;
    
     if(mobileno!=null || mobileno!=''){
        this.generateNsrsIdForm.patchValue({
        nameofSportScientist: aadharName,
        dob: formattedDob,
        sportScientistGender: aadharGender,
        img_path:aadharImage
      });    

      ['nameofSportScientist', 'dob', 'sportScientistGender'].forEach(control=>
        this.generateNsrsIdForm.get(control)?.disable()
      )
      
     }else{
        this.generateNsrsIdForm.patchValue({
        nameofSportScientist: aadharName,
        dob: formattedDob,
        sportScientistGender: aadharGender,
        img_path:aadharImage,
        sportScientistPhoneNo:mobileno
      });    

      ['nameofSportScientist', 'dob', 'sportScientistGender','sportScientistPhoneNo'].forEach(control=>
        this.generateNsrsIdForm.get(control)?.disable()
      )
     }
    
  }

  getTrackShirtSize(){
    this.loader=true
    this.registrationService.trackShirtSize().pipe(takeUntil(this.subject)).subscribe({
      next:(res:any)=>{
        this.loader=false
        this.trackShirtSize=res
      },
      error:()=>{
        this.loader=false
      }
    })
  }

  sportScientistDiscipline = new FormControl('', [Validators.required]);

  get f() {
    return this.generateNsrsIdForm.controls;
  }

  profilePicFileUpload(files: any) {
    if (!files.length) return;
    if (
      ['jpg', 'jpeg', 'png'].includes(
        this.registrationService.verifyDocumentFileExtension(files[0])
      )
    ) {
      if (files[0].size <= 1048576) {
        const formData = new FormData();
        formData.append('file', files[0], files[0].name);
        formData.append('path', 'Profile/sportsscientist');
        formData.append('uploadType', '1');
        let imageUploadUrl: string;
        this.loader = true;
        this.registrationService
          .uploadFile(formData)
          .pipe(first())
          .subscribe({
            next: (response: any) => {
              this.loader = false;
              if (response.isUploaded) {
                this.alertService.swalPopSuccess('File Uploaded');
                imageUploadUrl = response.filedataList[0].filePath;
                this.generateNsrsIdForm
                  .get('img_path')
                  ?.setValue(imageUploadUrl);
                this.profilePicUrl = environment.fileUrl + imageUploadUrl;
              } else {
                this.profilePicUrl = '';
                this.alertService.swalPopError(
                  response.errorMsg || 'Upload Failed! Please Try Again.'
                );
              }
            },
            error: () => {
              this.loader = false;
            },
          });
      } else {
        this.alertService.swalPopError('File Size must be less than 1MB.');
      }
    } else {
      this.alertService.swalPopError('File Format Not Supported.');
    }
  }

  generateNsrsId() {
    let name = this.generateNsrsIdForm.get('nameofSportScientist')?.getRawValue();
    let email = this.generateNsrsIdForm.value.sportScientistEmail;
    let mobile = this.generateNsrsIdForm.get('sportScientistPhoneNo')?.getRawValue();
    let stateId = this.generateNsrsIdForm.get('sportScientistGender')?.getRawValue();
    let dob = this.generateNsrsIdForm.get('dob')?.getRawValue();
    let password = this.generateNsrsIdForm.value.password;
    let sportId = this.generateNsrsIdForm.value.sportScientistDiscipline;
    let tshirt_size = this.generateNsrsIdForm.value.tshirt_size;
    let st_uni_id = this.generateNsrsIdForm.value.part_state_uni;
    let gametype_id = this.generateNsrsIdForm.value.gametype_id;
    // console.log(this.generateNsrsIdForm.value)
    if (this.generateNsrsIdForm.valid) {
      this.loader = true;
      forkJoin([
        this.registrationService.isAlreadyRegistered(
          this.generateNsrsIdForm.controls['sportScientistEmail']?.value,
          '2'
        ),
        this.registrationService.isAlreadyRegistered(
          this.generateNsrsIdForm.controls['sportScientistPhoneNo']?.getRawValue(),
          '1'
        ),
      ])
        .pipe(
          first(),
          switchMap(
            ([isEmailDuplicate, isPhoneDuplicate]: [boolean, boolean]) => {
              // if (isEmailDuplicate || isPhoneDuplicate) {
              if (isEmailDuplicate) {
                this.loader = false;
                this.alertService.swalPopError(`
              ${
                // isEmailDuplicate && isPhoneDuplicate
                //   ? 'Email and Phone Number'
                //   : isEmailDuplicate
                //   ? 'Email'
                //   : 'Phone Number'
                'Email'
              } ${
                  // isEmailDuplicate && isPhoneDuplicate ? 'are' : 'is'
                  'is'
                } already registered!`);

                return EMPTY;
              }

              return this.registrationService.SportScientistRegistration(
                this.generateNsrsIdForm.value.img_path,
                name,
                email,
                mobile,
                stateId,
                this.datePipe.transform(dob, 'yyyy-MM-dd')!,
                this.encryptionService.encryptionAES(password),
                sportId,
                tshirt_size,
                st_uni_id,
                gametype_id,
                this.aadhaarToken
              );
            }
          )
        )
        .subscribe({
          next: (res: any) => {
            this.loader = false;
            if (res) {
              Swal.fire({
                confirmButtonText: 'Click here to continue',
                customClass: {
                  container: 'swal2-htmlcontainer-sportScientistsignin',
                  htmlContainer: 'htmlcontainer-sportScientistsignin',
                  popup: 'swal2-show-sportScientistsignin',
                  confirmButton: 'btn btn-primary btn-blue',
                },
                buttonsStyling: false,
                allowOutsideClick: false,
                allowEscapeKey: false,
                html:
                  '<h3>NSRS ID Generated</h3>' +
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
              </p>`,
              }).then((resultthen) => {
                if (resultthen.isConfirmed) {
                  this.loader = true;
                  localStorage.clear();
                  this.authenticationService
                    .login(
                      res,
                      this.encryptionService.encryptionAES(Date.now()+'\''+password),
                      'username'
                    )
                    .subscribe({
                      next: (data) => {
                        this.loader = false;
                        if (
                          data.length == 1 &&
                          data[0].isPasswordValidated == false
                        ) {
                          this.alertService.swalPopErrorTimer(
                            'You have entered wrong Password'
                          );
                          setInterval(() => {
                            window.location.reload();
                          }, 1500);
                        } else if (data.length == 0) {
                          this.alertService.swalPopErrorTimer(
                            'You have entered wrong Username'
                          );
                          setInterval(() => {
                            window.location.reload();
                          }, 1500);
                        } else if (
                          data.length == 1 &&
                          data[0].isPasswordValidated == true
                        ) {
                          localStorage.clear();
                          localStorage.setItem(
                            'token',
                            JSON.stringify(data[0].token)
                          );
                          localStorage.setItem(
                            'loginUserdata',
                            JSON.stringify(data)
                          );
                          this.loader = true;
                          this.authenticationService
                            .generateSessionData(
                              data[0].role_id,
                              data[0].user_id
                            )
                            .subscribe({
                              next: (res: any) => {
                                this.loader = false;
                                localStorage.setItem(
                                  'sessiondata',
                                  JSON.stringify(res)
                                );
                                // this.router.navigate(['/sdo-dashboard'])
                                this.authenticationService.openWindow(
                                  res.sessionId
                                );
                              },
                              error: () => {
                                this.loader = false;
                                console.error(
                                  'error caught in generateSessionData'
                                );
                                this.alertService.swalPopError(
                                  'Something went wrong! Please try again.'
                                );
                              },
                            });
                        } else if (data.length > 1) {
                          Swal.fire({
                            confirmButtonText: 'Login',
                            customClass: {
                              confirmButton: 'btn btn-primary btn-blue',
                            },
                            position: 'center',
                            icon: 'success',
                            text: 'Registration Successful',
                            showConfirmButton: true,
                            buttonsStyling: false,
                            allowOutsideClick: false,
                            allowEscapeKey: false,
                          })
                            .then(() =>
                              this.router.navigate(['/login'], {
                                queryParams: { appId: this.appId },
                              })
                            )
                            .catch(() =>
                              this.router.navigate(['/login'], {
                                queryParams: { appId: this.appId },
                              })
                            );
                        }
                      },
                      error: () => {
                        this.loader = false;
                        this.alertService.swalPopError(
                          'Something went wrong! Please try again.'
                        );
                        console.error('error caught in Login');
                      },
                    });

                  //this.router.navigate(['/sportScientist-dashboard'])
                }
              });
            } else {
            }
          },
          error: () => {
            this.loader = false;
            console.error(
              'error caught in getting SportScientistRegisteration'
            );
            this.alertService.swalPopError(
              'Something went wrong! Please try again.'
            );
          },
        });
    } else {
      this.generateNsrsIdForm.markAllAsTouched();
    }
  }
 
  ngOnDestroy() {
    this.subject.unsubscribe();
  }
}
