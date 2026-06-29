import { Component, OnInit } from '@angular/core';
import { MaterialModule } from '../material.module';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RegistrationService } from '../services/registration.service';
import { Subject, takeUntil } from 'rxjs';
import { LoaderComponent } from '../loader/loader.component';
import { AlertService } from '../services/alert.service';
import { environment } from 'src/environments/environment';
import { EncryptionService } from '../services/encryption.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { OtpVerificationComponent } from '../otpVerification/otpVerification.component';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import Swal from 'sweetalert2';
import { ActivatedRoute, Router } from '@angular/router';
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
  selector: 'app-technicalOfficial',
  templateUrl: './technicalOfficial.component.html',
  styleUrls: ['./technicalOfficial.component.scss'],
  // standalone:true,
  // imports:[MaterialModule,ReactiveFormsModule,CommonModule,LoaderComponent,MatDialogModule],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE]},
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ]
})



export class TechnicalOfficialComponent implements OnInit {

  hide:boolean = true
  hide1:boolean = true
  todayDate=new Date
  sportMasterList:any
  technicalOffForm!:FormGroup
  profilePicUrl!:any
  trackShirtSize:any
  pantSizeList:any
  stateList:any
  contactAddDistrictListonState:any
  permanentAddDistrictListonState:any
  permanentAddBlockList:any
  contactAddblockList:any
  contactAddCityList:any
  permanentAddCityList:any
  contactAddPinCodeList:any
  permanentAddPinCodeList:any
  mainLoader:boolean=false
  mainLoader1:boolean=false
  mainLoader2:boolean=false
  mainLoader3:boolean=false
  passwordPattern:string='^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-_]).{8,}$'
  nsfDetails:any
  staticFileURl:any=environment.fileUrl
  // termsAndConditions:boolean=false

  unsubscribe: Subject<any> = new Subject();
  isAdhar=true;
  aadhaarToken:any;
  hideProfileUpload:boolean = false
  constructor(private _fb:FormBuilder,private _registrationService:RegistrationService,private datePipe:DatePipe,
    private _alertService:AlertService,private _encryptionService:EncryptionService,
    private _dialog:MatDialog,
    private route:ActivatedRoute,
    private router:Router,
    private aadhaarRegistrationService:AadhaarRegistrationService
  ) { }

  ngOnInit() {
    // this.minDateDob=this.getminDate()
    // console.log(this.minDateDob)
    // console.log(this.todayDate.getFullYear())
    this.createTOForm()
    this.getSportMasterList()
    this.getTrackShirtSize()
    this.getPantSize()
    this.getStateListForIndia()
    this.aadhaarToken = this.route.snapshot.queryParamMap.get('code'); 
      if (!this.aadhaarToken) {
      this._alertService.swalPopWarning1('You are currently accessing an outdated registration page. You will now be redirected to the latest page.'
      ).then((result: any) => {
        if (result.isConfirmed) {
          this.technicalOffForm.disable();
          this.router.navigate(['/registration']);
        }
      });
      return;
    }
    if(this.aadhaarToken){
      this.registrationWithAadhaar(this.aadhaarToken)
    }
  }

  age!:Number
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
    debugger
    if(mobileno != null || mobileno != ''){
      this.technicalOffForm.patchValue({
        name: aadharName,
        dob: formattedDob,
        gender: aadharGender,
        img_path:aadharImage,
      });    
  
      ['name', 'dob', 'gender'].forEach(control=>
        this.technicalOffForm.get(control)?.disable()
      );
    }else{
      this.technicalOffForm.patchValue({
        name: aadharName,
        dob: formattedDob,
        gender: aadharGender,
        img_path:aadharImage,
        mobile:mobileno
      });    
  
      ['name', 'dob', 'gender','mobile'].forEach(control=>
        this.technicalOffForm.get(control)?.disable()
      );
    }
    this.getDate();
  }
  getDate(){
    this.age=this.todayDate.getFullYear()-Number(this.datePipe.transform(this.technicalOffForm.get('dob')?.getRawValue(), 'yyyy-MM-dd')?.split('-')[0])
    // console.log(this.age)
  }
  

  // getminDate(){
  //   var month;
  //   if(this.todayDate.getMonth()<9){
  //     month='0'+(this.todayDate.getMonth()+1)
  //   }
  //   return this.todayDate.getFullYear()+'-'+month+'-'+this.todayDate.getDate()
  // }

  createTOForm(){
    this.technicalOffForm=this._fb.group({
      name:['',Validators.required],
      dob:['',Validators.required],
      gender: ['',Validators.required],
      sport_id:['',Validators.required],
      nsf_name:['', Validators.required],
      // nsf_email:['',Validators.compose([Validators.required,Validators.email])],
      nsf_email:[{ value: '', disabled: true }, Validators.required],
      // nsf_phone:['',Validators.compose([Validators.required, Validators.maxLength(10)])],
      nsf_phone:[{ value: '', disabled: true }, Validators.required],
      nsf_mobile:[''],
      nsf_designation:['',Validators.required],
      to_level:['',Validators.required],
      suit_size:['',Validators.required],
      shirt_size:['',Validators.required],
      pant_size:['',Validators.required],
      user_name:['',Validators.required],
      password:['',Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
      confirmPass:['',Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
      mobile:['',Validators.compose([Validators.required,Validators.maxLength(10),Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")])],
      alt_mobile:['',Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")],
      email:['',Validators.compose([Validators.required,Validators.email])],
      alt_email:['',Validators.compose([Validators.email])],
      comm_add_1:['',Validators.required],
      comm_add_2:[''],
      comm_pincode:['',Validators.required],
      comm_state_id:['',Validators.required],
      comm_city_id:['',Validators.required],
      comm_district_id:['',Validators.required],
      comm_block_id:[''],
      per_same_as_comm:[false],
      per_add_1:['',Validators.required],
      per_add_2:[''],
      per_pincode:['',Validators.required],
      per_state_id:['',Validators.required],
      per_city_id:['',Validators.required],
      per_district_id:['',Validators.required],
      per_block_id:[''],
      // aadhar:['',Validators.compose([Validators.required,Validators.pattern("^[2-9]{1}[0-9]{3}[0-9]{4}[0-9]{4}$")])],
      aadhar:[''],
      // pan:['',Validators.compose([Validators.required,Validators.pattern("[A-Z]{5}[0-9]{4}[A-Z]{1}")])],
      pan:['',Validators.compose([Validators.pattern("[a-zA-Z]{5}[0-9]{4}[a-zA-Z]{1}")])],
      other_document_path:[''],
      img_path:[''],
      bank_account_number:['',Validators.required],
      bank_name:[{ value: '', disabled: true }, Validators.required],
      bank_ifsc_code:['',Validators.required],
      bank_cancelled_cheque:[''],
      termsAndCondition:[false]
    })
  }

  getSportMasterList(){
    this.mainLoader=true
    this._registrationService.SportList().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        this.sportMasterList=res
      },error:()=>{
        this.mainLoader=false
      }
    })
  }

  getTrackShirtSize(){
    this.mainLoader1=true
    this._registrationService.trackShirtSize().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader1=false
        // console.log(res)
        this.trackShirtSize=res
      },
      error:()=>{
        this.mainLoader1=false
      }
    })
  }

  getPantSize(){
    this.mainLoader2=true
    this._registrationService.pantSize().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader2=false
        this.pantSizeList=res
      },
      error:()=>{
        this.mainLoader2=false
      }
    })
  }

  getStateListForIndia(){
    this.mainLoader3=true
    this._registrationService.stateListOnCountry(1).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader3=false
        this.stateList=res
      },
      error:()=>{
        this.mainLoader3=false
      }
    })
  }

  getDistrictListOnState(stateId:any,addType:string,check?:string,valueToSet?:any){
    this.mainLoader=true
    this._registrationService.districtList(stateId).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(addType=='Contact') this.contactAddDistrictListonState=res
        if(addType=='Permanent') this.permanentAddDistrictListonState=res
        // if(check=='Permanent'){
        //   console.log("valuetoSet" ,valueToSet)
        //   this.technicalOffForm.get('per_district_id')?.setValue(valueToSet)
        //   this.getBlockListOnDistrict(this.technicalOffForm.get('per_district_id')?.value,'Permanent','Permanent',this.technicalOffForm.get('comm_block_id')?.value)
        //   this.getPinCodeList(this.technicalOffForm.get('per_district_id')?.value,'Permanent','Permanent',this.technicalOffForm.get('comm_pincode')?.value)
        // }
        if(addType=='Contact'){
          this.technicalOffForm.patchValue({
            comm_block_id: '',
            comm_district_id: '',
            comm_city_id: '',
            comm_pincode: '',
          });
        }
        if(addType=='Permanent'){
          this.technicalOffForm.patchValue({
            per_pincode:'',
            per_city_id:'',
            per_district_id:'',
            per_block_id:'',
          });
        }

        this.onKeyDown()
        this.getCityListOnState(stateId,addType,check,this.technicalOffForm.get('comm_city_id')?.value)
      },
      error:()=>{
        this.mainLoader=false
      }
    })
  }

  getBlockListOnDistrict(districtId:any,addType:string,check?:string,valueToSet?:any){

    this.mainLoader=true
    this._registrationService.blockList(districtId).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(addType=='Contact') this.contactAddblockList=res
        if(addType=='Permanent') this.permanentAddBlockList=res
        // if(check=='Permanent'){
        //   console.log("valuetoSet" ,valueToSet)
        //   this.technicalOffForm.get('per_block_id')?.setValue(valueToSet)
        // }

        if(addType=='Contact'){
          this.technicalOffForm.get('comm_block_id')?.setValue('')
        }
        if(addType=="Permanent") this.technicalOffForm.get('per_block_id')?.setValue('')
       
        this.onKeyDown()
      },
      error:()=>{
        this.mainLoader=false
      }
    })
  }

  getCityListOnState(stateId:any,addType:string,check?:string,valueToSet?:any){
    this.mainLoader1=true
    this._registrationService.cityList(stateId).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader1=false
        if(addType=='Contact') this.contactAddCityList=res
        if(addType=='Permanent') this.permanentAddCityList=res
        // if(check=='Permanent'){
        //   console.log("valuetoSet" ,valueToSet)
        //   this.technicalOffForm.get('per_city_id')?.setValue(valueToSet)
        // }
        this.onKeyDown()
      },
      error:()=>{
        this.mainLoader1=false
      }
    })
  }

  getPinCodeList(districtId:any,addType:string,check?:string,valueToSet?:any){
    this.mainLoader=true
    this._registrationService.pincodeList(districtId).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(addType=='Contact') this.contactAddPinCodeList=res
        if(addType=='Permanent') this.permanentAddPinCodeList=res
        // if(check=='Permanent'){
        //   this.technicalOffForm.get('per_pincode')?.setValue(valueToSet)
        // }

        if(addType=='Contact'){
          this.technicalOffForm.get('comm_pincode')?.setValue('')
        }
        if(addType=='Permanent'){
          this.technicalOffForm.get('per_pincode')?.setValue('')
        }
        this.onKeyDown()

        
      },
      error:()=>{
        this.mainLoader=false
      }
    })
  }

  // permanentAddressChange(value:any){
  //   if(this.technicalOffForm.get('per_same_as_comm')?.value){
  //     this.technicalOffForm.get('per_add_1')?.setValue(this.technicalOffForm.get('comm_add_1')?.value)
  //     this.technicalOffForm.get('per_add_2')?.setValue(this.technicalOffForm.get('comm_add_2')?.value)
  //     this.technicalOffForm.get('per_state_id')?.setValue(this.technicalOffForm.get('comm_state_id')?.value)
  //     // to set district
  //     if(this.technicalOffForm.get('comm_state_id')?.value) this.getDistrictListOnState(this.technicalOffForm.get('comm_state_id')?.value,'Permanent','Permanent',this.technicalOffForm.get('comm_district_id')?.value)
  //   }else{
  //     this.technicalOffForm.get('per_add_1')?.setValue('')
  //     this.technicalOffForm.get('per_add_2')?.setValue('')
  //     this.technicalOffForm.get('per_pincode')?.setValue('')
  //     this.technicalOffForm.get('per_state_id')?.setValue('')
  //     this.technicalOffForm.get('per_city_id')?.setValue('')
  //     this.technicalOffForm.get('per_district_id')?.setValue('')
  //     this.technicalOffForm.get('per_block_id')?.setValue('')
  //   }
  // }

  updateFieldStatus() {
    if (!this.technicalOffForm.value.comm_add_1 && !this.technicalOffForm.value.comm_add_2 && !this.technicalOffForm.value.comm_pincode && !this.technicalOffForm.value.comm_state_id && !this.technicalOffForm.value.comm_city_id && !this.technicalOffForm.value.comm_district_id && !this.technicalOffForm.value.comm_block_id) {
      return true
    } else {
      return false
    }
  }

  toggle(check?: any) {
    if (this.technicalOffForm.get('per_same_as_comm')?.value) {

      this.permanentAddDistrictListonState = this.contactAddDistrictListonState
      this.permanentAddCityList = this.contactAddCityList
      this.permanentAddBlockList = this.contactAddblockList
      this.permanentAddPinCodeList = this.contactAddPinCodeList
      this.technicalOffForm.patchValue({
        per_add_1: this.technicalOffForm.value.comm_add_1,
        per_add_2: this.technicalOffForm.value.comm_add_2,
        per_pincode: this.technicalOffForm.value.comm_pincode,
        per_state_id: this.technicalOffForm.value.comm_state_id,
        per_district_id: this.technicalOffForm.value.comm_district_id,
        per_city_id: this.technicalOffForm.value.comm_city_id,
        per_block_id: this.technicalOffForm.value.comm_block_id,
      });
    }
    else {
      this.permanentAddDistrictListonState = []
      this.permanentAddCityList = []
      this.permanentAddBlockList = []
      this.permanentAddPinCodeList = []
      this.technicalOffForm.patchValue({
        per_add_1: '',
        per_add_2: '',
        per_pincode: '',
        per_state_id: '',
        per_district_id: '',
        per_city_id: '',
        per_block_id: '',
      });

    }

  }

  onKeyDown(event?: any) {
    if (this.technicalOffForm.get('per_same_as_comm')?.value) {
      this.permanentAddDistrictListonState = []
      this.permanentAddCityList = []
      this.permanentAddBlockList = []
      this.permanentAddPinCodeList = []
      this.technicalOffForm.patchValue({
        per_add_1: '',
        per_add_2: '',
        per_pincode: '',
        per_state_id: '',
        per_district_id: '',
        per_city_id: '',
        per_block_id: '',
        per_same_as_comm:false
      });
    }

  }

  getBankDetails(ifscCode:any){
    // console.log(ifscCode)
    if(ifscCode==''){
      return
    }
    // this._registrationService.getIFSCFromRazorPay(ifscCode).subscribe({
    //   next:(res:any)=>{
    //     console.log(res)
    //     debugger
    //   }
    // })
    this.mainLoader=true
    this._registrationService.getBankDetails(ifscCode).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        // console.log(res)
        if(res){
          this.technicalOffForm.get('bank_name')?.setValue(res.bank_name)
        }else{
          this.technicalOffForm.get('bank_ifsc_code')?.setValue('')
          this._alertService.swalPopError('Invalid IFSC Code')
        }
      },
      error:()=>{
        this.technicalOffForm.get('bank_ifsc_code')?.setValue('')
        this._alertService.swalPopError('Invalid IFSC Code')
        this.mainLoader=false
      }
    })
  }

  checkUserName(data:any,type:string){
    this.technicalOffForm.markAllAsTouched()
    if(data.length==0){
      return
    }
    this.mainLoader=true
    this._registrationService.isAlreadyRegistered(data,type).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        // console.log(res)
        if(res){
          this.technicalOffForm.get('user_name')?.setValue('')
          this._alertService.swalPopError('UserName Already Exits')
        }else{
          this.saveToRegistration()
          // this._alertService.swalPopSuccess('UserName Verified')
        }
      },
      error:()=>{
        this.mainLoader=false
      }
    })
  }

  checkValidCredential(data:any,type:string,formControlname:string){
    // console.log(data)
    if(type=='1'){
      if(data.length!=10) return 
    }else if(type=='2'){
      if(!this.technicalOffForm.get(`${formControlname}`)?.valid) return
    }
    this.mainLoader=true
    this._registrationService.isAlreadyRegistered(data,type).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(!res){
          // this._registrationService.generateRegistrationOtp(this._encryptionService.encryptionAES(data),type).pipe(takeUntil(this.unsubscribe)).subscribe({
          //   next:(res:any)=>{
          //     console.log(res)
          //     if(res>0){
          //       const dialogRef = this._dialog.open(OtpVerificationComponent,{
          //         // width:'5000px',
          //         width:'500px',
          //         data:{data,type,res},
          //         autoFocus: false,
          //         // panelClass:'commonDialogBox',
          //         disableClose: true 
          //       });
          //       dialogRef.afterClosed().subscribe({
          //         next:(res:any)=>{
          //           console.log(res)
          //           if(res==undefined){
          //             if(type=='1') this.technicalOffForm.get(`${formControlname}`)?.disable()
          //             if(type=='2') this.technicalOffForm.get(`${formControlname}`)?.disable()
          //             this._alertService.swalPopSuccess("Verified Successfully!")
          //           }else{
          //             if(type=='1'){
          //               this.technicalOffForm.get(`${formControlname}`)?.setValue('')
          //               this._alertService.swalPopError('Mobile Not Verified.')
          //             }else if(type=='2'){
          //               this.technicalOffForm.get(`${formControlname}`)?.setValue('')
          //               this._alertService.swalPopError('Email Not Verified.')
          //             }
          //           }
          //         }
          //       })
          //     }else{
          //       this._alertService.swalPopError('Invalid Credential!')
          //     }
          //   }
          // })
        }else{
          if(type=='1'){
            this.technicalOffForm.get(`${formControlname}`)?.setValue('')
            this._alertService.swalPopError('Mobile Number Already Exist.')
          }else if(type=='2'){
            this.technicalOffForm.get(`${formControlname}`)?.setValue('')
            this._alertService.swalPopError('Email Already Exist.');
          } 
        }
      },
      error:()=>{
        this.mainLoader=false
      }
    })
  }

  profilePicFileUpload(files:any){
    if(!files.length) return
    if(['jpg', 'jpeg', 'png'].includes(this.verifyDocumentFileExtension(files[0]))){
      if(files[0].size < 2097152){
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", `Profile/Others`);
        formData.append("uploadType","1");
        let imageUploadUrl:string
        this.mainLoader=true
        this._registrationService.uploadFile(formData).pipe(takeUntil(this.unsubscribe)).subscribe({
          next:(response:any)=>{
            this.mainLoader=false
            if (response.isUploaded) {
              this._alertService.swalPopSuccess('File Uploaded');
              imageUploadUrl = response.filedataList[0].filePath;
              this.technicalOffForm.get('img_path')?.setValue(imageUploadUrl)
              this.profilePicUrl=this.staticFileURl+imageUploadUrl;
            } else {
              this.profilePicUrl=''
              this._alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error:()=>{
            this.mainLoader=false
          }
        })
      }else{
        this._alertService.swalPopError('File Size must be less than 2mb.')
      }
    }else{
      this._alertService.swalPopError('File Format Not Supported.')
    }
  }

  documentToUploadFileUpload(files:any){
    if(!files.length) return
    if(['jpg', 'jpeg', 'png'].includes(this.verifyDocumentFileExtension(files[0]))){
      if(files[0].size < 5242880){
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", `documents/Others`);
        formData.append("uploadType","1");
        let imageUploadUrl:string
        this.mainLoader=true
        this._registrationService.uploadFile(formData).pipe(takeUntil(this.unsubscribe)).subscribe({
          next:(response:any)=>{
            this.mainLoader=false
            if (response.isUploaded) {
              this._alertService.swalPopSuccess('File Uploaded');
              imageUploadUrl = response.filedataList[0].filePath;
              this.technicalOffForm.get('other_document_path')?.setValue(imageUploadUrl)
              // this.profilePicUrl=environment.fileUrl+imageUploadUrl;
            } else {
              // this.profilePicUrl=''
              this._alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error:()=>{
            this.mainLoader=false
          }
        })
      }else{
        this._alertService.swalPopError('File Size must be less than 5mb.')
      }
    }else{
      this._alertService.swalPopError('File Format Not Supported.')
    }
  }

  cancelCheque(files:any){
    if(!files.length) return
    if(['jpg', 'jpeg', 'png'].includes(this.verifyDocumentFileExtension(files[0]))){
      if(files[0].size < 5242880){
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", `documents/canceledCheck`);
        formData.append("uploadType","1");
        let imageUploadUrl:string
        this.mainLoader=true
        this._registrationService.uploadFile(formData).pipe(takeUntil(this.unsubscribe)).subscribe({
          next:(response:any)=>{
            this.mainLoader=false
            if (response.isUploaded) {
              this._alertService.swalPopSuccess('File Uploaded');
              imageUploadUrl = response.filedataList[0].filePath;
              this.technicalOffForm.get('bank_cancelled_cheque')?.setValue(imageUploadUrl)
              // this.profilePicUrl=environment.fileUrl+imageUploadUrl;
            } else {
              // this.profilePicUrl=''
              this._alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error:()=>{
            this.mainLoader=false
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

  saveToRegistration(){
    // console.log(this.technicalOffForm.getRawValue())
    this.technicalOffForm.markAllAsTouched()
    
    if(this.technicalOffForm.get('password')?.value!=this.technicalOffForm.get('confirmPass')?.value){
      this._alertService.swalPopError('Password and Confirm Password Mismatch.')
      return
    }
    // console.log(this.technicalOffForm.get('dob')?.value.split('-')[0])
    if(!this.technicalOffForm.get('termsAndCondition')?.value){
      this._alertService.swalPopWarning('Please Accept Terms And Conditions.')
      return
    }
    if(this.technicalOffForm.get('img_path')?.value==''){
      this._alertService.swalPopWarning('Upload Profile Pic')
      return
    }
    if(this.technicalOffForm.get('other_document_path')?.value==''){
      this._alertService.swalPopWarning('Document Required')
      return
    }
    if(this.technicalOffForm.get('bank_cancelled_cheque')?.value==''){
      this._alertService.swalPopWarning('Cancelled Cheque Required')
      return
    }
    // if(this.technicalOffForm.get(''))

    if(this.technicalOffForm.get('mobile')?.getRawValue()!='' && this.technicalOffForm.valid){
      this.mainLoader=true
      this._registrationService.generateRegistrationOtp(this.technicalOffForm.get('mobile')?.getRawValue(),'1').pipe(takeUntil(this.unsubscribe)).subscribe({
        next:(res:any)=>{
          this.mainLoader=false
          var data=this.technicalOffForm.get('mobile')?.getRawValue()
          var type='1'
          if(res>0){
            const dialogRef = this._dialog.open(OtpVerificationComponent,{
              // width:'5000px',
              width:'500px',
              // width:'500px',
              // height:'auto',
              data:{data,type,res},
              autoFocus: false,
              // panelClass:'commonDialogBox',
              disableClose: true 
            });
            dialogRef.afterClosed().subscribe({
              next:(res:any)=>{
                if(res==undefined){
                  if(type=='1') this.technicalOffForm.get('mobile')?.disable()
                  // if(type=='2') this.volunteerForm.get(`${formControlname}`)?.disable()
                  // this._alertService.swalPopSuccess("Verified Successfully!")
                  //OTP Verified Now save of Volunteer Registration
                  this.technicalOffForm.get('dob')?.setValue( this.datePipe.transform(this.technicalOffForm.get('dob')?.getRawValue(), 'yyyy-MM-dd'))
                  if(this.technicalOffForm.get('gender')?.getRawValue()=='M' || this.technicalOffForm.get('gender')?.getRawValue()=='F' || this.technicalOffForm.get('gender')?.getRawValue()=='T'){
                    const technicalOffFormData = this.technicalOffForm.getRawValue()
                    // technicalOffFormData.aadhar = this._encryptionService.encryptionAES(technicalOffFormData.aadhar)
                    technicalOffFormData.aadhar_token = this.aadhaarToken;
                    this.mainLoader=true
                    // this._registrationService.technicalOfficialRegistration(this.technicalOffForm.getRawValue()).pipe(takeUntil(this.unsubscribe)).subscribe({
                    this._registrationService.technicalOfficialRegistration(technicalOffFormData).pipe(takeUntil(this.unsubscribe)).subscribe({
                      next:(res:any)=>{
                        this.mainLoader=false
                        if(res){
                          Swal.fire({
                            // confirmButtonText:'Click here to continue',
                            confirmButtonText:'CLOSE',
                            customClass:{
                              container: 'swal2-htmlcontainer-volunteer',
                              htmlContainer: 'htmlcontainer-volunteer',
                              popup: 'swal2-show-volunteer',
                              confirmButton: 'btn btn-primary btn-blue btn-custom'
                            },
                            html:'<h3 class="mb-0">Technical Official Registered Successfully.</h3>'  +
                            `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
                            `<p class="mb-0">
                            <table>
                            <tr>
                            <td><strong>Technical Official Name : </strong></td>
                            <td>${this.technicalOffForm.get('name')?.getRawValue()}</td>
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
                          }).then(resultthen=>{
                            if(resultthen.isConfirmed){
                              // this._router.navigate(['/login'])
                              // this.volunteerForm.reset()
                              setInterval(()=>{
                                window.location.reload();
                              },1000)
                            }        
                          })
                        }else{
                          this.mainLoader=false
                          this._alertService.swalPopError('Something Went Wrong.')
                        }
                      },
                      error:()=>{
                        this._alertService.swalPopError('Something Went Wrong.')
                        this.mainLoader=false
                      }
                    })
                  }else{
                    setInterval(()=>{
                      window.location.reload();
                    },1000)
                  }
                }else{
                  if(type=='1'){
                    this.technicalOffForm.get('mobile')?.setValue('');
                    this._alertService.swalPopError('Mobile Not Verified.');
                  }
                  // else if(type=='2'){
                  //   this.volunteerForm.get(`${formControlname}`)?.setValue('')
                  //   this._alertService.swalPopError('Email Not Verified.')
                  // }
                }
              }
            })
          }else{
            this._alertService.swalPopError('Invalid Credential!')
          }
        },error:()=>{
          this.mainLoader=false
        }
      })
    }else{
      if(this.technicalOffForm.get('mobile')?.getRawValue()==''){
        this._alertService.swalPopError('Please Enter Your Mobile Number.')
      }else if(!this.technicalOffForm.valid){
        this._alertService.swalPopError('Invalid Inputs.')
        this.technicalOffForm.markAllAsTouched()
      }
    }


    // if(this.technicalOffForm.get('mobile')?.value!=''){
    //   console.log(this.technicalOffForm.get('mobile')?.value)
    //   this.mainLoader=true
    //   this._registrationService.generateRegistrationOtp(this.technicalOffForm.get('mobile')?.value,'1').pipe(takeUntil(this.unsubscribe)).subscribe({
    //     next:(res:any)=>{
    //       this.mainLoader=false
    //       var data=this.technicalOffForm.get('mobile')?.value
    //       var type='1'
    //       if(res>0){
    //         const dialogRef = this._dialog.open(OtpVerificationComponent,{
    //           // width:'5000px',
    //           width:'500px',
    //           // width:'500px',
    //           // height:'auto',
    //           data:{data,type,res},
    //           autoFocus: false,
    //           // panelClass:'commonDialogBox',
    //           disableClose: true 
    //         });
    //         dialogRef.afterClosed().subscribe({
    //           next:(res:any)=>{
    //             if(res==undefined){
    //               if(type=='1') this.technicalOffForm.get('mobile')?.disable()
    //               // if(type=='2') this.volunteerForm.get(`${formControlname}`)?.disable()
    //               // this._alertService.swalPopSuccess("Verified Successfully!")
    //               //OTP Verified Now save of Volunteer Registration


    //               this.technicalOffForm.get('dob')?.setValue(this.datePipe.transform(this.technicalOffForm.get('dob')?.value, 'yyyy-MM-dd'))
    //               this._registrationService.saveVolunteerRegistration(this.technicalOffForm.getRawValue()).pipe(takeUntil(this.unsubscribe)).subscribe({
    //                 next:(res:any)=>{
    //                   this.mainLoader=false
    //                   if(res){
    //                     Swal.fire({
    //                       // confirmButtonText:'Click here to continue',
    //                       confirmButtonText:'CLOSE',
    //                       customClass:{
    //                         container: 'swal2-htmlcontainer-technicalofficial',
    //                         htmlContainer: 'htmlcontainer-technicalofficial',
    //                         popup: 'swal2-show-technicalofficial',
    //                         confirmButton: 'btn btn-primary btn-blue btn-custom'
    //                       },
    //                       html:'<h3 class="mb-0">Volunteer Registered Successfully.</h3>'  +
    //                       `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
    //                       `<p class="mb-0">
    //                       <table>
    //                       <tr>
    //                       <td><strong>Volunteer Name : </strong></td>
    //                       <td>${this.technicalOffForm.get('name')?.value}</td>
    //                       </tr>
    //                       <tr>
    //                       <td><strong>NSRS ID (Identification Number) :  </strong></td>
    //                       <td>${res}</td>
    //                       </tr>
    //                       <tr>
    //                       <td colspan="2" > <hr style="margin:0px; padding:0px;"></td>
    //                       </tr>
    //                       </table
    //                       </p>`,
    //                       buttonsStyling: false,
    //                       allowOutsideClick: false,
    //                       allowEscapeKey: false,
    //                     }).then(resultthen=>{
    //                       if(resultthen.isConfirmed){
    //                         // this._router.navigate(['/login'])
    //                         // this.volunteerForm.reset()
    //                         setInterval(()=>{
    //                           window.location.reload();
    //                         },1500)
    //                       }        
    //                     })
    //                   }else{
    //                     this.mainLoader=false
    //                     this._alertService.swalPopError('Something Went Wrong.')
    //                   }
    //                 },
    //                 error:()=>{
    //                   this._alertService.swalPopError('Something Went Wrong.')
    //                   this.mainLoader=false
    //                 }
    //               })
    //             }else{
    //               if(type=='1'){
    //                 this.technicalOffForm.get('mobile')?.setValue('')
    //                 this._alertService.swalPopError('Mobile Not Verified.')
    //               }
    //               // else if(type=='2'){
    //               //   this.volunteerForm.get(`${formControlname}`)?.setValue('')
    //               //   this._alertService.swalPopError('Email Not Verified.')
    //               // }
    //             }
    //           }
    //         })
    //       }else{
    //         this._alertService.swalPopError('Invalid Credential!')
    //       }
    //     },error:()=>{
    //       this.mainLoader=false
    //     }
    //   })
    // }else{
    //   this._alertService.swalPopError('Please Enter Your Mobile Number.')
    //   return
    // }
  }

  getNSFDetails(sport_id:any){
    this._registrationService.getNSFDetailsOnSportId(sport_id,1002).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(nsfDetails:any)=>{
        this.nsfDetails=nsfDetails
        this.technicalOffForm.get('nsf_name')?.setValue(nsfDetails.user_display_name)
        this.technicalOffForm.get('nsf_email')?.setValue(nsfDetails.email_id)
        this.technicalOffForm.get('nsf_phone')?.setValue(nsfDetails.mobile_no)
      },error:(err:any)=>{
        this._alertService.swalPopError('Something Went Wrong.')
      }
    })
  }

  setNSFDetails(nsfName:any){
    if(nsfName){
      var nsfValuesToSet=this.nsfDetails.filter((data:any)=>{
        if(data.user_display_name==nsfName) return data
      })
      if(!nsfValuesToSet[0].email_id) this._alertService.swalPopError('NSF EMAIL NOT FOUND!')
      if(!nsfValuesToSet[0].mobile_no) this._alertService.swalPopError('NSF MOBILE NOT FOUND!')
      this.technicalOffForm.get('nsf_email')?.setValue(nsfValuesToSet[0]?.email_id)
      this.technicalOffForm.get('nsf_phone')?.setValue(nsfValuesToSet[0]?.mobile_no)
    }else{
      this.technicalOffForm.get('nsf_email')?.setValue('')
      this.technicalOffForm.get('nsf_phone')?.setValue('')
    }
  }
  
  termsAndCondition(termsCheck:any){
    // console.log("termsCheck")
    // console.log(termsCheck)

  }

  ngOnDestroy(){
    this.unsubscribe.complete()
  }

}
