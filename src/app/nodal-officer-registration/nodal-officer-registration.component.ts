import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { LoaderComponent } from '../loader/loader.component';
import { MaterialModule } from '../material.module';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { RegistrationService } from '../services/registration.service';
import { AlertService } from '../services/alert.service';
import { Observable, Subject, map, startWith, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Common } from '../common/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { OtpVerificationComponent } from '../otpVerification/otpVerification.component';
import Swal from 'sweetalert2';
import * as moment from 'moment';
import { ChefDeMissionService } from '../services/chef-de-mission.service';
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
  selector: 'nodal-officer-registration',
  templateUrl: './nodal-officer-registration.component.html',
  styleUrls: ['./nodal-officer-registration.component.scss'],
  // standalone:true,
  // imports:[MaterialModule,ReactiveFormsModule,CommonModule,LoaderComponent,MatDialogModule],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ]
})
export class NodalOfficerRegistrationComponent implements OnInit {

  profilePicUrl: any;
  mainLoader: Boolean = false;
  cdmForm!: any;
  stateList: Array<any> = [];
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
  validateObject: any = []
 isAdhar:boolean=true
  unsubscribe: Subject<any> = new Subject();
  // maxDate:any = moment(new Date()).subtract(18, 'years').toISOString().slice(0, 10)
  toDate = new Date();

  get f() {
    return this.cdmForm.controls;
  }
  aadhaarToken:any;
  hideProfileUpload:boolean = false
  constructor(private _fb: FormBuilder, private registrationService: RegistrationService, private alertService: AlertService, private router: Router, private _dialog: MatDialog,
    private datePipe:DatePipe, 
    private cdmService:ChefDeMissionService, 
    private encryptionService:EncryptionService,
    private route:ActivatedRoute,
    private aadhaarRegistrationService:AadhaarRegistrationService
  ) {

  }

  // autoComplete code start
  universityOptions: any = [];
  // autoComplete code ends

  ngOnInit(): void {
    this.createcdmForm()
    this.getStateList();
    this.getPantSize();
    this.getshirtSize();
    this.aadhaarToken = this.route.snapshot.queryParamMap.get('code'); 
      if (!this.aadhaarToken) {
      this.alertService.swalPopWarning1('You are currently accessing an outdated registration page. You will now be redirected to the latest page.'
      ).then((result: any) => {
        if (result.isConfirmed) {
          this.cdmForm.disable();
          this.router.navigate(['/registration']);
        }
      });
      return;
    }
    if(this.aadhaarToken){
      this.registrationWithAadhaar(this.aadhaarToken)
    }
  }

  private _filter(value: any): string[] {
    const filterValue = value?.toLowerCase();
    return this.universityOptions.filter((option: any) => option.university_name.toLowerCase().includes(filterValue));
  }

  createcdmForm() {
    this.cdmForm = this._fb.group({
      _name: ['', Validators.required],
      father_name: ['', Validators.required],
      mother_name: ['', Validators.required],
      date_of_birth: ['', Validators.required],
      age: ['', Validators.required],
      gender: ['', Validators.required],
      // postal: ['', Validators.required],
      // mobile_number: ['', Validators.required],
      track_suit_size: ['', Validators.required],
      shirt_size: ['', Validators.required],
      pant_size: ['', Validators.required],
      // univerity: ['', Validators.required],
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
      identityFile: ['', this.identFileValidator()],
      // coachingCert: ['', Validators.required],
      terms_condition: ['', Validators.required],
      header_image: ['', Validators.required],
      gametype_id:['',Validators.required],
      part_state_uni:['',Validators.required],

    })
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
      this.cdmForm.patchValue({
        _name: aadharName,
        date_of_birth: formattedDob,
        gender: aadharGender,
        header_image:aadharImage,
      });    
  
      ['_name', 'date_of_birth', 'gender'].forEach(control=>
        this.cdmForm.get(control)?.disable()
      );

    }else{
       this.cdmForm.patchValue({
        _name: aadharName,
        date_of_birth: formattedDob,
        gender: aadharGender,
        header_image:aadharImage,
        mob_number:mobileno
      });    

      ['_name', 'date_of_birth', 'gender', 'mob_number'].forEach(control=>
        this.cdmForm.get(control)?.disable()
      );
    }
    this.calculateDob()
  }

  getStateList() {
    this.mainLoader = true;
    this.registrationService.StateList().subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false;
        this.stateList = res;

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


  getPantSize() {
    this.mainLoader = true;
    this.registrationService.pantSize().subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false;
        this.pantSizeList = res;
      } else {
        this.mainLoader = false;
        this.alertService.swalPopWarning('Something went wrong!!')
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
        if (type == 'contact') {
          this.cityList = res;
        } else {
          this.permanentCityList = res;
        }
        // this.cdmForm.patchValue({
        //    pin_code:'',
        //   // state:'',
        //    district:'',
        //    city:'',
        //    block:'',
        // });
        // this.resetAddressValue()

      } else {
        this.mainLoader = false;
        this.alertService.swalPopWarning('Something went wrong!!')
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
        if (type == 'contact') {
          this.districtList = res;
        } else {
          this.permanentDistrictList = res;
        }
        // this.resetAddressValue()
      } else {
        this.mainLoader = false;
        this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  getBlockList(districtId: any, type: String) {
    this.mainLoader = true;
    this.registrationService.blockList(districtId.target.value).subscribe((res: any) => {
      this.mainLoader = false
      if (res?.length > 0) {        
        if (type == 'contact') {
          this.blockList = res;
        } else {
          this.permanentBlockList = res;
        }
        // this.resetAddressValue()
        this.getPinCode(districtId.target.value, type)
      } else {
        this.alertService.swalPopWarning('Something went wrong!!')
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
        formData.append("path", type == 'header_image' ? `Profile/Others`: `documents/Others`);
        
        
        formData.append("uploadType", "1");
        let imageUploadUrl: string
        //this.mainLoader=true
        this.registrationService.uploadFile(formData).subscribe({
          next: (response: any) => {
            this.mainLoader = false
            if (response.isUploaded) {

              if (type == 'aadhar') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.cdmForm.get('fileDocument')?.setValue(imageUploadUrl)
              } else if (type == 'identity') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.cdmForm.get('identityFile')?.setValue(imageUploadUrl)
              } else if (type == 'header_image') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.cdmForm.get('header_image')?.setValue(imageUploadUrl)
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
        this.mainLoader = false
        if (type == 'contact') {
          this.pinCode = res;
        } else {
          this.permanent_pincode = res;
        }
        // this.resetAddressValue()
      } else {
        this.mainLoader = false;
        this.alertService.swalPopWarning('Something went wrong!!')
      }
    }, (error) => {
      this.mainLoader = false;
      this.alertService.swalPopWarning('Something went wrong!!')
    })
  }

  changeState(type:string){
    if (this.getFormControlValue('sameAs')) {
      this.resetAddressValue()
    }
    this.resetOnChangeState(type)
  }
  resetOnChangeState(type:string){
    if(type =='contact'){
      this.districtList = [];
      this.cityList = [];
      this.blockList = [];
      this.pinCode= [];
      this.cdmForm.patchValue({
        pin_code: '',
        district: '',
        city: '',
        block: '',
      })
    }else{
      this.permanentDistrictList = []
      this.permanentCityList = []
      this.permanentBlockList = []
      this.permanent_pincode = []
      this.cdmForm.patchValue({
        comp_pin_code: '',
        comp_district: '',
        comp_city: '',
        comp_block: '',
      });

    }
  }
  changeDistrict(type:string){
    if (this.getFormControlValue('sameAs')) {
      this.resetAddressValue()
    }
    this.resetBlockPinCode(type)
  }

  resetBlockPinCode(type:string){
    if(type =='contact'){
      this.blockList = [];
      this.pinCode= [];
      this.cdmForm.patchValue({
        pin_code: '',
        block: '',
      })
    }else{
      this.permanentBlockList = []
      this.permanent_pincode = []
      this.cdmForm.patchValue({
        comp_pin_code: '',
        comp_block: '',
      });

    }
  }
  changeBlockPinCityCommon(){
    if (this.getFormControlValue('sameAs')) {
      this.resetAddressValue()
    }
  }


  verifyMobileEmail() {
    if(this.cdmForm.get('password')?.value != this.cdmForm.get('confirm_password')?.value) {
      this.alertService.swalPopWarning('Password and Confirm Password MisMatch')
      return
    }
    if (!this.cdmForm.valid) {
      this.cdmForm.markAllAsTouched()
      this.alertService.swalPopWarning('Please fill all required field!!')
    } else if((this.getFormControlValue('IdentityProof') == 'yes' && (this.getFormControlValue('identityFile') == '' || this.getFormControlValue('identityFile') == undefined || this.getFormControlValue('identityFile') == null)) ){
      this.alertService.swalPopWarning('Please fill all required field!!')
    }
    else{
      this.getVerification()
    }

  }

  getVerification(): any {
    this.mainLoader = true

    return forkJoin(
      // as of RxJS 6.5+ we can use a dictionary of sources
      {
        // mobile: this.registrationService.isAlreadyRegistered(this.cdmForm.value.mob_number, '1'),
        Email: this.registrationService.isAlreadyRegistered(this.cdmForm.value.email, '2'),
        Username: this.registrationService.isAlreadyRegistered(this.cdmForm.value.user_name, '3')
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
        error: () =>{
          this.alertService.swalPopWarning('Something went wrong!!')
          this.mainLoader = false
        },
      })
  }


  openOTPDialog() {
    this.mainLoader = true
    this.registrationService.generateRegistrationOtp(this.getFormControlValue('mob_number'), '1').pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res: any) => {
        this.mainLoader = false
        var data = this.getFormControlValue('mob_number')
        var type = '1'
        if (res > 0) {
          const dialogRef = this._dialog.open(OtpVerificationComponent, {
            // width:'5000px',
            width: '500px',
            // width:'500px',
            // height:'auto',
            data: { data, type, res },
            autoFocus: false,
            // panelClass:'commonDialogBox',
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
    if (this.cdmForm.value.sameAs) {


      this.sameAddressValue()

    }
    else {
      this.resetAddressValue()

    }

  }

  updateFieldStatus() {
    if (!this.cdmForm.value.address1 && !this.cdmForm.value.pin_code && !this.cdmForm.value.state && !this.cdmForm.value.district && !this.cdmForm.value.city && !this.cdmForm.value.block) {
      return true
    } else {
      return false
    }
  }

  UpdateIdentity(val: any, type: string) {
    if (type == 'identity') {
      this.cdmForm.patchValue({
        IdentityProof: val?.target?.value
      })

      this.identFileValidator()
      if (val?.target?.value == 'no') {
        this.cdmForm.patchValue({
          identityFile: ''
        })
      }

    }

  }

  identFileValidator() {
    if (this.cdmForm?.get('IdentityProof')?.value == 'yes') {
      return Validators.required
    }
    else {
      return Validators.nullValidator
    }
  }

  registerUser() {
    let payLoads = {
      fullname: this.cdmForm.get('_name')?.getRawValue(),
      fatherFullName: this.getFormControlValue('father_name'),
      motherFullName: this.getFormControlValue('mother_name'),
      dateOfBirth: this.datePipe.transform(this.cdmForm.get('date_of_birth')?.getRawValue(),'yyyy-MM-ddThh:mm:ss'),
      gender: this.cdmForm.get('gender')?.getRawValue(),
      // university_detail_id: this.getFormControlValue('univerity')?.university_detail_id,
      mobile: this.cdmForm.get('mob_number')?.getRawValue(),
      altMobile: this.getFormControlValue('alt_mob_number'),
      email: this.getFormControlValue('email'),
      altEmail: this.getFormControlValue('alt_email'),
      commAdd1: this.getFormControlValue('address1'),
      commAdd2: this.getFormControlValue('address2'),
      commPincode: this.getFormControlValue('pin_code'),
      commStateId: parseInt(this.getFormControlValue('state')),
      commCityId: parseInt(this.getFormControlValue('city')),
      commDistrictId: parseInt(this.getFormControlValue('district')),
      commBlockId: parseInt(this.getFormControlValue('block')),
      perSameAsComm: this.getFormControlValue('sameAs'),
      perAdd1: this.getFormControlValue('comp_address1'),
      perAdd2: this.getFormControlValue('comp_address2'),
      perPincode: this.getFormControlValue('comp_pin_code'),
      perStateId: parseInt(this.getFormControlValue('comp_state')),
      perCityId: parseInt(this.getFormControlValue('comp_city')),
      perDistrictId: parseInt(this.getFormControlValue('comp_district')),
      perBlockId: parseInt(this.getFormControlValue('comp_block')),
      suitSize: this.getFormControlValue('track_suit_size'),
      shirtSize: this.getFormControlValue('shirt_size'),
      pantSize: parseInt(this.getFormControlValue('pant_size')),
      aadhar: this.getFormControlValue('adhaar_card'),
      passport: this.getFormControlValue('passport'),
      serviceIdImagePath: this.getFormControlValue('identityFile'),
      documentPath: this.getFormControlValue('fileDocument'),
      userName: this.getFormControlValue('user_name'),
      // user_display_name: this.getFormControlValue('user_name'),
      password: this.encryptionService.encryptionAES(this.getFormControlValue('confirm_password')),
      // chkserviceIdProof: this.getFormControlValue('IdentityProof') == 'yes' ? true : false,
      // chkCoachingCert: this.getFormControlValue('coachingCert') == 'yes' ? true : false,
      profileImage: this.getFormControlValue('header_image'),
      // roleId:1006 //cdm
      roleId:666, //NO
      st_uni_id:this.getFormControlValue('part_state_uni'),
      gametype_id:this.getFormControlValue('gametype_id'),
      aadhar_token:this.aadhaarToken
    }
    // console.log(payLoads)
    this.cdmService.registrationCDM(payLoads).subscribe({
      next:(res:any)=>{
        this.mainLoader= false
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
          html: '<h3 class="mb-0">Nodal Officer Registered Successfully.</h3>' +
            `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
            `<p class="mb-0">
          <table>
          <tr>
          <td><strong>Nodal Officer Name : </strong></td>
          <td>${this.cdmForm.get('_name')?.getRawValue()}</td>
          </tr>
          <tr>
          <td><strong>NSRS ID (Identification Number) :  </strong></td>
          <td>${res}</td>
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
      },
      error:(error) => {
        this.mainLoader = false;
        this.alertService.swalPopWarning('Something went wrong!!')
      }
    }) 

  }


  getFormControlValue(value: string) {
    return this.cdmForm?.get(value)?.value
  }
  displayFn(univerity: string | any) {
    return univerity?.university_name;
  }

  resetForm() {
    // this.router.navigate(['/nodal-officer-registration'])
    this.cdmForm.reset()
    this.profilePicUrl = ''
    this.cdmForm.patchValue({
      gender: "",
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
      // univerity: '',
      header_image: '',
      IdentityProof:'',
      // coachingCert:''
    })

    let identity_one:any = document.getElementById("identity_one");
    identity_one.checked = false;
    let identity_two:any = document.getElementById("identity_two");
    identity_two.checked = false;
    // let cert_one:any = document.getElementById("cert_one");
    // cert_one.checked = false;
    // let cert_two:any = document.getElementById("cert_two");
    // cert_two.checked = false;

    // this.cdmForm.get('gender').enable();
    // this.cdmForm.get('_name').enable();
    // this.cdmForm.get('date_of_birth').enable();
    // this.cdmForm.get('mob_number').enable();
    // this.cdmForm.updateValueAndVadility()



  }

  onKeyDown(event: any) {
    if (this.getFormControlValue('sameAs')) {
      this.resetAddressValue()
    }

  }

  sameAddressValue() {
    this.permanentDistrictList = this.districtList
    this.permanentCityList = this.cityList
    this.permanentBlockList = this.blockList
    this.permanent_pincode = this.pinCode
    this.cdmForm.patchValue({
      comp_address1: this.cdmForm.value.address1,
      comp_address2: this.cdmForm.value.address2,
      comp_pin_code: this.cdmForm.value.pin_code,
      comp_state: this.cdmForm.value.state,
      comp_district: this.cdmForm.value.district,
      comp_city: this.cdmForm.value.city,
      comp_block: this.cdmForm.value.block,
    });
  }


  calculateDob() {
    // let timeDiff = Math.abs(Date.now() - this.getFormControlValue('date_of_birth'));
    // console.log(Date.now(),this.getFormControlValue('date_of_birth'))
    // console.log(timeDiff)
    // debugger
    // let age = Math.floor((timeDiff / (1000 * 3600 * 24)) / 365.25);
    // this.cdmForm.patchValue({
    //   age: age
    // })
    let age = this.toDate.getFullYear() - Number(this.datePipe.transform(this.cdmForm.get('date_of_birth')?.getRawValue(),'yyyy-MM-dd')?.split('-')[0]);
    this.cdmForm.patchValue({
      age:age
    })
  }

  resetAddressValue()
  {
    this.permanentDistrictList = []
    this.permanentCityList = []
    this.permanentBlockList = []
    this.permanent_pincode = []
    this.cdmForm.patchValue({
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
      sameAs:false
    });
  }

}

