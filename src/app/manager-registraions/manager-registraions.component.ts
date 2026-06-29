
import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { LoaderComponent } from '../loader/loader.component';
import { MaterialModule } from '../material.module';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { RegistrationService } from '../services/registration.service';
import { AlertService } from '../services/alert.service';
import { ManagerService } from '../services/manager.service';
import { Observable, Subject, map, startWith, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Common } from '../common/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { OtpVerificationComponent } from '../otpVerification/otpVerification.component';
import Swal from 'sweetalert2';
import * as moment from 'moment';
import { MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { EncryptionService } from '../services/encryption.service';
import { AadhaarRegistrationService } from '../services/aadhaar-registration.service';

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
  selector: 'app-manager-registraions',
  templateUrl: './manager-registraions.component.html',
  styleUrls: ['./manager-registraions.component.scss'],
  // standalone:true,
  // imports:[MaterialModule,ReactiveFormsModule,CommonModule,LoaderComponent,MatDialogModule],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ]
})
export class ManagerRegistraionsComponent implements OnInit {
  @ViewChild('autoCompleteInput', { static: false, read: MatAutocompleteTrigger }) trigger!: MatAutocompleteTrigger;

  profilePicUrl: any;
  mainLoader: Boolean = false;
  managerForm!: any;
  stateList: Array<any> = [];
  sportMasterList: Array<any> = [];
  cityList: Array<any> = [];
  districtList: Array<any> = [];
  pantSizeList: Array<any> = [];
  shirtSizelist: Array<any> = [];
  blockList: Array<any> = [];
  permanentCityList: Array<any> = [];
  permanentDistrictList: Array<any> = [];
  permanentBlockList: Array<any> = [];
  passwordPattern: string = '^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-_]).{8,}$'
  hide: boolean = true;
  hide1: boolean = true;
  pinCode: Array<any> = []
  permanent_pincode: Array<any> = []
  basePath: string = environment.fileUrl
  common: any = Common
  validateObject: any = [];

   isAdhar:boolean=true
  unsubscribe: Subject<any> = new Subject();
  maxDate: any = moment(new Date()).subtract(18, 'years').toISOString().slice(0, 10)
  filterUnveristyListItems: Array<any> = []
  get f() {
    return this.managerForm.controls;
  }
  aadhaarToken:any;
  hideProfileUpload:boolean = false
  constructor(
    private _fb: FormBuilder, 
    private registrationService: RegistrationService, 
    private alertService: AlertService, 
    private managerService: ManagerService,
    private router: Router, 
    private _dialog: MatDialog,
    private _encryptionService: EncryptionService,
    private aadhaarRegistrationService:AadhaarRegistrationService,
    private route:ActivatedRoute
  ) {

  }

  // autoComplete code start
  universityOptions: any = [];
  filteredOptions!: Observable<any>;
  // autoComplete code ends

  ngOnInit(): void {
    this.createManagerForm()
    this.getUniversityList()
    this.getStateList();
    this.getDisplineList();
    this.getPantSize();
    this.getshirtSize();
    this.getStateList();

    // autocomplete filter starts
    this.filteredOptions = this.managerForm.controls['univerity'].valueChanges.pipe(
      startWith(''),

      map(value => value ? this._filter(value || '') : this.universityOptions.slice())
    );
    // autocomplete filter ends
    this.aadhaarToken = this.route.snapshot.queryParamMap.get('code'); 
      if (!this.aadhaarToken) {
      this.alertService.swalPopWarning1('You are currently accessing an outdated registration page. You will now be redirected to the latest page.'
      ).then((result: any) => {
        if (result.isConfirmed) {
          this.managerForm.disable();
          this.router.navigate(['/registration']);
        }
      });
      return;
    }
    if(this.aadhaarToken){
      this.registrationWithAadhaar(this.aadhaarToken)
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
    if(mobileno != null || mobileno != ''){
      this.managerForm.patchValue({
        _name: aadharName,
        date_of_birth: formattedDob,
        gender: aadharGender,
        header_image:aadharImage,
      });    

      ['_name', 'date_of_birth', 'gender'].forEach(control=>
        this.managerForm.get(control)?.disable()
      );  
    }else{
      this.managerForm.patchValue({
        _name: aadharName,
        date_of_birth: formattedDob,
        gender: aadharGender,
        header_image:aadharImage,
        mob_number:mobileno
      });    
  
      ['_name', 'date_of_birth', 'gender', 'mob_number'].forEach(control=>
        this.managerForm.get(control)?.disable()
      );
    }
    this.calculateDob()
  }

  private _filter(value: any): any[] {

    const filterValue = !value?.university_detail_id && value != '' ? value?.toLocaleLowerCase() : ''

    let filterItems = this.universityOptions.filter((option: any) => option.university_name.toLocaleLowerCase().includes(filterValue));

    if (filterItems?.length) {
      this.filterUnveristyListItems = filterItems
      return filterItems
    }
    else {
      this.filterUnveristyListItems = []
      this.managerForm.patchValue({
        univerity: ''
      })
      this.managerForm.controls?.univerity.markAsTouched();
      return [{ university_detail_id: 'null', university_name: 'No Item found' }]
    }




  }
  ngAfterViewInit() {
    this.trigger.panelClosingActions
      .subscribe(e => {
    
        this.managerForm.patchValue({
          univerity: ''
        })
        setTimeout(() => {
          this.managerForm.controls?.univerity.markAsTouched();
        }, 300);
      
        // this.managerForm.markAllAsTouched()
      });

     
  }
  updateValue(event: any) {
    // console.log(this.getFormValue('univerity'))
    // this.managerForm.controls?.univerity.markAsTouched();

    // let item = this.filterUnveristyListItems

    // let filter_items = item.filter((res: any) => res?.university_name.toLocaleLowerCase().includes(this.getFormValue('univerity')?.toLocaleLowerCase()))


    // if (filter_items?.length == 1) {
    //   this.managerForm.patchValue({
    //     univerity: filter_items[0]
    //   })
    // } else {
    //   this.managerForm.patchValue({
    //     univerity: ['']
    //   })
    // }



    // if (!this.getFormValue('univerity')?.university_detail_id) {


    // }

    // this.getFormValue('univerity')
  }

  updateUnivesityValue(event: any) {
          this.managerForm.patchValue({
        univerity: event?.option?.value
      })

  }


  createManagerForm() {
    this.managerForm = this._fb.group({
      _name: ['', Validators.required],
      father_name: ['', Validators.required],
      mother_name: ['', Validators.required],
      date_of_birth: ['', Validators.required],
      age: ['', Validators.required],
      gender: ['', Validators.required],
      // postal: ['', Validators.required],
      sport_discipline: ['', Validators.required],
      // mobile_number: ['', Validators.required],
      track_suit_size: ['', Validators.required],
      shirt_size: ['', Validators.required],
      pant_size: ['', Validators.required],
      univerity: ['', Validators.required],
      user_name: ['', Validators.required],
      password: ['', [Validators.required, Validators.pattern(this.passwordPattern)]],
      confirm_password: ['', Validators.required],
      mob_number: ['', Validators.required],
      alt_mob_number: [''],
      email: ['', Validators.required],
      alt_email: [''],
      address1: ['', Validators.required],
      address2: [''],
      pin_code: ['', Validators.required],
      state: ['', Validators.required],
      district: ['', Validators.required],
      city: ['', Validators.required],
      block: [''],
      comp_address1: ['', Validators.required],
      comp_address2: [''],
      comp_pin_code: ['', Validators.required],
      comp_state: ['', Validators.required],
      comp_district: ['', Validators.required],
      comp_city: ['', Validators.required],
      comp_block: [''],
      adhaar_card: [''],
      passport: [''],
      fileDocument: ['', Validators.required],
      sameAs: [false, Validators.required],
      IdentityProof: ['', Validators.required],
      certFile: ['', this.certFileValidator()],
      identityFile: ['', this.identFileValidator()],
      coachingCert: ['', Validators.required],
      terms_condition: ['', Validators.required],
      header_image: ['', Validators.required],
      gametype_id:['',Validators.required],
      part_state_uni:['',Validators.required],

    })
  }

  getStateList() {
    this.mainLoader = true;
    this.registrationService.StateList().subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false;
        this.stateList = res;
        this.managerForm.patchValue({
          pin_code: '',
          district: '',
          city: '',
          block: '',
        });
      }
      else {
        this.mainLoader = false;
        // this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  getDisplineList() {
    this.mainLoader = true;
    this.managerService.getSportList().subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false;
        this.sportMasterList = res;

      } else {
        this.mainLoader = false;
        // this.alertService.swalPopWarning('Something went wrong!!')
      }

    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!');
    })
  }

  getPantSize() {
    this.mainLoader = true;
    this.registrationService.pantSize().subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false;
        this.pantSizeList = res;
      } else {
        this.mainLoader = false;
        // this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  getCity(stateId: any, type: String) {
    this.mainLoader = true;
    this.registrationService.cityList(stateId.target.value).subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false;
        this.onKeyDown()
        if (type == 'contact') {
          this.cityList = res;
          this.managerForm.patchValue({
            pin_code: '',
            block: '',
          });


        } else {
          this.permanentCityList = res;
          this.managerForm.patchValue({
            comp_pin_code: '',
            comp_block: ''
          });
        }
        // this.managerForm.patchValue({
        //    pin_code:'',
        //   // state:'',
        //    district:'',
        //    city:'',
        //    block:'',
        // });
        // this.resetAddressValue()

      } else {
        this.mainLoader = false;
        // this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  getshirtSize() {
    this.mainLoader = true;
    this.registrationService.trackShirtSize().subscribe((res: any) => {
      if (res.length > 0) {
        this.mainLoader = false;
        this.shirtSizelist = res;
      } else {
        this.mainLoader = false;
        this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  getDistrict(stateId: any, type: String) {
    this.mainLoader = true;
    this.registrationService.districtList(stateId.target.value).subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false;
        this.onKeyDown()
        if (type == 'contact') {
          this.districtList = res;
          this.managerForm.patchValue({
            pin_code: '',
            city: '',
            block: '',
          });
        } else {
          this.permanentDistrictList = res;
          this.managerForm.patchValue({
            comp_pin_code: '',
            comp_city: '',
            comp_block: ''
          });
        }

      } else {
        this.mainLoader = false;
        // this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  getBlockList(districtId: any, type: String) {
    this.mainLoader = true;
    this.registrationService.blockList(districtId.target.value).subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false
        this.onKeyDown()
        if (type == 'contact') {
          this.blockList = res;
          this.managerForm.patchValue({
            pin_code: ''
          });
        } else {
          this.permanentBlockList = res;
          this.managerForm.patchValue({
            comp_pin_code: ''
          });
        }

        this.getPinCode(districtId.target.value, type)
      } else {
        this.mainLoader = false;
        // this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  uploadDocument(files: any, type: string) {
    if (!files.length) return
    if (['jpg', 'jpeg', 'png'].includes(this.verifyDocumentFileExtension(files[0]))) {

      let imageSize = type == 'header_image' ? 2000000 : 5000000
      if (files[0].size < imageSize) {
        this.mainLoader = true
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", type == 'header_image' ? `Profile/Others` : `documents/Others`);


        formData.append("uploadType", "1");
        let imageUploadUrl: string
        //this.mainLoader=true
        this.registrationService.uploadFile(formData).subscribe({
          next: (response: any) => {
            this.mainLoader = false
            if (response.isUploaded) {

              if (type == 'aadhar') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.managerForm.get('fileDocument')?.setValue(imageUploadUrl)
              } else if (type == 'cert') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.managerForm.get('certFile')?.setValue(imageUploadUrl)
              } else if (type == 'identity') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.managerForm.get('identityFile')?.setValue(imageUploadUrl)
              } else if (type == 'header_image') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.managerForm.get('header_image')?.setValue(imageUploadUrl)
                this.profilePicUrl = environment.fileUrl + imageUploadUrl
              }
            } else {
              // this.profilePicUrl=''
              this.mainLoader = false;
              this.alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error: () => {
            this.mainLoader = false;
            this.alertService.swalPopWarning('Something went wrong!!')
          }
        })
      } else {
        this.mainLoader = false
        this.alertService.swalPopError(type == 'header_image' ? 'File Size is greater than  2mb.' : 'File Size is greater than  5mb.')
      }

    } else {
      this.mainLoader = false;
      this.alertService.swalPopError('File Format Not Supported.')
    }
  }
  verifyDocumentFileExtension(file: any) {
    var fileIndex = file.name.lastIndexOf(".") + 1;
    var fileExtension = file.name.substr(fileIndex, file.name.length).toLowerCase();
    return fileExtension;
  }

  getPinCode(districtId: number, type: String) {
    this.registrationService.pincodeList(districtId).subscribe((res: any) => {
      if (res?.length > 0) {
        this.onKeyDown()
        this.mainLoader = false
        if (type == 'contact') {
          this.pinCode = res;

        } else {
          this.permanent_pincode = res;
          // this.resetAddressValue()
        }

      } else {
        this.mainLoader = false;
        // this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }


  verifyMobileEmail() {
    // console.log(this.managerForm.value);
    if (this.managerForm.get('password').value != this.managerForm.get('confirm_password').value) {
      this.alertService.swalPopError('Password and Confirm Password MisMatch.')
      return
    }

    if (!this.managerForm.valid || this.getFormValue('univerity') == '') {
      this.managerForm.markAllAsTouched()
      this.alertService.swalPopWarning('Please fill all required field!!')
    }
    else if ((this.getFormValue('IdentityProof') == 'yes' && (this.getFormValue('identityFile') == '' || this.getFormValue('identityFile') == undefined || this.getFormValue('identityFile') == null)) || (this.getFormValue('coachingCert') == 'yes' && (this.getFormValue('certFile') == '' || this.getFormValue('certFile') == undefined || this.getFormValue('certFile') == null))) {
      this.alertService.swalPopWarning('Please fill all required field!!')
    }
    else {
      this.getVerification()
    }

  }

  getVerification(): any {
    this.mainLoader = true

    return forkJoin(
      // as of RxJS 6.5+ we can use a dictionary of sources
      {
        // mobile: this.registrationService.isAlreadyRegistered(this.managerForm.value.mob_number, '1'), // suggested by Dhiraj sir and omendra 11/02/2024
        Email: this.registrationService.isAlreadyRegistered(this.managerForm.value.email, '2'),
        Username: this.registrationService.isAlreadyRegistered(this.managerForm.value.user_name, '3')
      }
    )
      // { google: object, microsoft: object, users: array }
      .subscribe({
        next: value => this.validateObject = value,
        complete: () => {
          this.mainLoader = false
          if (this.validateObject?.Username) {
            this.alertService.swalPopWarning('Username already registered!!')
          }
          // else if (this.validateObject?.mobile) {
          //   this.alertService.swalPopWarning('Mobile number already registered!!')
          // }
          else if (this.validateObject?.Email) {
            this.alertService.swalPopWarning('Email already exists!!')
          }
          else {
            this.openOTPDialog()

          }

        },
        error: () => {
          this.alertService.swalPopWarning('Something went wrong!!')
          this.mainLoader = false
        },
      })
  }


  openOTPDialog() {
    this.mainLoader = true
    this.registrationService.generateRegistrationOtp(this.managerForm.get('mob_number').getRawValue(), '1').pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res: any) => {
        this.mainLoader = false
        var data = this.managerForm.get('mob_number').getRawValue()
        var type = '1'
        if (res > 0) {
          const dialogRef = this._dialog.open(OtpVerificationComponent, {
            width: '500px',
            data: { data, type, res },
            autoFocus: false,
            disableClose: true
          });
          dialogRef.afterClosed().subscribe({
            next: (res: any) => {
              if (res == undefined) {
                this.registerUser()
              }
              else {
                this.alertService.swalPopError('Not verified!!')
              }

            }
          })

        } else {
          this.alertService.swalPopError('Invalid Credential!')
        }
      }, error: () => {
        this.mainLoader = false
      }
    })
  }




  toggle(event: any) {
    if (this.managerForm.value.sameAs) {


      this.sameAddressValue()

    }
    else {
      this.resetAddressValue()

    }

  }

  updateFieldStatus() {
    if (!this.managerForm.value.address1 && !this.managerForm.value.pin_code && !this.managerForm.value.state && !this.managerForm.value.district && !this.managerForm.value.city && !this.managerForm.value.block) {
      return true
    } else {
      return false
    }
  }

  UpdateIdentity(val: any, type: string) {
    if (type == 'cert') {
      this.managerForm.patchValue({
        coachingCert: val?.target?.value
      })

      this.certFileValidator()
      if (val?.target?.value == 'no') {
        this.managerForm.patchValue({
          certFile: ''
        })
      }

    } else {

      this.managerForm.patchValue({
        IdentityProof: val?.target?.value
      })

      this.identFileValidator()
      if (val?.target?.value == 'no') {
        this.managerForm.patchValue({
          identityFile: ''
        })
      }
    }

  }

  certFileValidator() {
    if (this.managerForm?.get('coachingCert')?.value == 'yes') {
      return Validators.required
    }
    else {
      return Validators.nullValidator
    }
  }
  identFileValidator() {
    if (this.managerForm?.get('IdentityProof')?.value == 'yes') {
      return Validators.required
    }
    else {
      return Validators.nullValidator
    }
  }

  getUniversityList() {
    this.managerService.getUniversityList().subscribe((res: any) => {
      if (res?.code == 200) {
        this.universityOptions = res.data
      }
      else {
        this.mainLoader = false;
        this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  registerUser() {
    let payLoads = {
      full_name: this.managerForm.get('_name').getRawValue(),
      father_full_name: this.getFormValue('father_name'),
      mother_full_name: this.getFormValue('mother_name'),
      date_of_birth: this.managerForm.get('date_of_birth').getRawValue(),
      gender: this.managerForm.get('gender').getRawValue(),
      university_detail_id: this.getFormValue('univerity')?.university_detail_id,
      mobile_number: this.managerForm.get('mob_number').getRawValue(),
      alternate_mobile_number: this.getFormValue('alt_mob_number'),
      email_id: this.getFormValue('email'),
      alternate_email_id: this.getFormValue('alt_email'),
      comm_add_1: this.getFormValue('address1'),
      comm_add_2: this.getFormValue('address2'),
      comm_pincode: this.getFormValue('pin_code'),
      comm_state_id: parseInt(this.getFormValue('state')),
      comm_city_id: parseInt(this.getFormValue('city')),
      comm_district_id: parseInt(this.getFormValue('district')),
      comm_block_id: parseInt(this.getFormValue('block')),
      per_same_as_comm: this.getFormValue('sameAs'),
      per_add_1: this.getFormValue('comp_address1'),
      per_add_2: this.getFormValue('comp_address2'),
      per_pincode: this.getFormValue('comp_pin_code'),
      per_state_id: parseInt(this.getFormValue('comp_state')),
      per_city_id: parseInt(this.getFormValue('comp_city')),
      per_district_id: parseInt(this.getFormValue('comp_district')),
      per_block_id: parseInt(this.getFormValue('comp_block')),
      sport_detail_id: this.getFormValue('sport_discipline'),
      suit_size: this.getFormValue('track_suit_size'),
      shirt_size: this.getFormValue('shirt_size'),
      pant_size: parseInt(this.getFormValue('pant_size')),
      // aadhar_number: this._encryptionService.encryptionAES(this.getFormValue('adhaar_card')),
      aadhar_number: this.getFormValue('adhaar_card'),
      passport_number: this.getFormValue('passport'),
      service_id_image_path: this.getFormValue('identityFile'),
      coaching_certificate_image: this.getFormValue('certFile'),
      aadhar_image_path: this.getFormValue('fileDocument'),
      user_name: this.getFormValue('user_name'),
      user_display_name: this.getFormValue('user_name'),
      password: this._encryptionService.encryptionAES(this.getFormValue('confirm_password')),
      chkserviceIdProof: this.getFormValue('IdentityProof') == 'yes' ? true : false,
      chkCoachingCert: this.getFormValue('coachingCert') == 'yes' ? true : false,
      profile_Image_Path: this.getFormValue('header_image'),
      st_uni_id: this.getFormValue('part_state_uni'),
      gametype_id: this.getFormValue('gametype_id'),
      aadhar_token: this.aadhaarToken
    }


    this.managerService.registerManager(payLoads).subscribe((res: any) => {
      if (res?.code == 200) {
        // this.alertService.swalPopSuccess('Registered successfully!!')
        // this.router.navigateByUrl('/registration')

        Swal.fire({
          // confirmButtonText:'Click here to continue',
          confirmButtonText: 'CLOSE',
          customClass: {
            container: 'swal2-htmlcontainer-volunteer',
            htmlContainer: 'htmlcontainer-volunteer',
            popup: 'swal2-show-volunteer',
            confirmButton: 'btn btn-primary btn-blue btn-custom'
          },
          html: '<h3 class="mb-0">Manager Registered Successfully.</h3>' +
            `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
            `<p class="mb-0">
          <table>
          <tr>
          <td><strong>Manager Name : </strong></td>
          <td>${this.managerForm.get('_name')?.getRawValue()}</td>
          </tr>
          <tr>
          <td><strong>NSRS ID (Identification Number) :  </strong></td>
          <td>${res?.data}</td>
          </tr>
          <tr>
          <td colspan="2" > <hr style="margin:0px; padding:0px;"></td>
          </tr>
          </table
          </p>`,
          buttonsStyling: false,
          allowOutsideClick: false,
          allowEscapeKey: false,
        }).then((resultthen: any) => {
          if (resultthen.isConfirmed) {

            this.resetForm()

          }
        })
      }
      else {
        this.mainLoader = false;
        this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })


  }


  getFormValue(value: string) {
    return this.managerForm?.get(value)?.value
  }
  displayFn(univerity: string | any) {
    return univerity?.university_name;
  }

  resetForm() {
    this.managerForm.reset()
    this.profilePicUrl = ''
    this.managerForm.patchValue({
      gender: "",
      sport_discipline: "",
      track_suit_size: "",
      shirt_size: "",
      pant_size: "",
      state: "",
      district: "",
      city: "",
      block: "",
      pin_code: "",
      comp_state: "",
      comp_district: "",
      comp_city: "",
      comp_block: "",
      comp_pin_code: "",
      univerity: '',
      header_image: '',
      IdentityProof: '',
      coachingCert: '',
    })

    let identity_one: any = document.getElementById("identity_one");
    identity_one.checked = false;
    let identity_two: any = document.getElementById("identity_two");
    identity_two.checked = false;
    let cert_one: any = document.getElementById("cert_one");
    cert_one.checked = false;
    let cert_two: any = document.getElementById("cert_two");
    cert_two.checked = false;






  }

  onKeyDown(event?: any) {
    if (this.getFormValue('sameAs')) {
      this.resetAddressValue()
    }

  }

  sameAddressValue() {
    this.permanentDistrictList = this.districtList
    this.permanentCityList = this.cityList
    this.permanentBlockList = this.blockList
    this.permanent_pincode = this.pinCode
    this.managerForm.patchValue({
      comp_address1: this.managerForm.value.address1,
      comp_address2: this.managerForm.value.address2,
      comp_pin_code: this.managerForm.value.pin_code,
      comp_state: this.managerForm.value.state,
      comp_district: this.managerForm.value.district,
      comp_city: this.managerForm.value.city,
      comp_block: this.managerForm.value.block,
    });
  }


  calculateDob() {
    // let timeDiff = Math.abs(Date.now() - this.getFormValue('date_of_birth'));
    const dobValue = this.managerForm.get('date_of_birth')?.getRawValue();
    if (!dobValue) return
    const dob = new Date(dobValue);
    const timeDiff = Math.abs(Date.now() - dob.getTime());
    let age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);
    this.managerForm.patchValue({
      age: age
    })
  }

  resetAddressValue() {
    this.permanentDistrictList = []
    this.permanentCityList = []
    this.permanentBlockList = []
    this.permanent_pincode = []
    this.managerForm.patchValue({
      comp_address1: '',
      comp_address2: '',
      comp_pin_code: '',
      comp_state: '',
      comp_district: '',
      comp_city: '',
      comp_block: '',
      // pin_code:'',
      // state:'',
      // district:'',
      // city:'',
      // block:'',
      sameAs: false
    });


  }

  resetCommunicationAddress() {
    this.districtList = []
    this.cityList = []
    this.blockList = []
    this.pinCode = []
    this.managerForm.patchValue({

      pin_code: '',
      district: '',
      city: '',
      block: '',

    });

  }
}
