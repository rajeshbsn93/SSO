import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from '../services/alert.service';
import { RegistrationService } from '../services/registration.service';
import { EMPTY, Subject, Subscription, first, switchMap, takeUntil } from 'rxjs';
import { OtpVerificationComponent } from '../otpVerification/otpVerification.component';
import { MatDialog } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_LOCALE, MAT_DATE_FORMATS } from '@angular/material/core';
import { environment } from 'src/environments/environment';
import { AccreditationService, IEntityItem, IGETRCList } from '../services/accreditation.service';
import { ActivatedRoute, Params, Router } from '@angular/router';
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
  selector: 'app-accredtion-registration',
  templateUrl: './accredtion-registration.component.html',
  styleUrls: ['./accredtion-registration.component.scss'],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ]
})
export class AccredtionRegistrationComponent implements OnInit, OnDestroy {
  @ViewChild('fileInput') fileInput!: ElementRef<any>;
  profilePicUrl!: string
  accreditationForm!: FormGroup

  mainLoader: Boolean = false
  trackShirtSize: any

  fileUrl: string = environment.fileUrl

  unsubscribe: Subject<any> = new Subject();
  validateObject: any
  responsibleOrganization:Array<any> =[]

  entityList: IEntityItem[] = [];
  entityLoader: boolean = (
    this.activatedRoute.snapshot.queryParams['gameType'] && 
    this.activatedRoute.snapshot.queryParams['entity']
  ) ? true : false;
  rcListLoader: boolean = false;

  rcList:Array<any> = [];
  entityStateList:Array<any> = [];
  entityCityList:Array<any> = [];
  entityDisciplineList:Array<any> = [];
  gamesList:Array<any> = []
  // gamesList: {name: string; value: number | null, disabled: boolean}[] = [
  //   {name: 'Select Khelo India Games*', value: null, disabled: true},
  //   {name: 'Khelo India Winter Games', value: 3, disabled: false},
  //   {name: 'Khelo India Youth Games', value: 2, disabled: false}
  // ];
  subscription: Subscription = new Subscription();

  constructor(private _fb: FormBuilder, 
    private _alertService: AlertService, 
    private _registrationService: RegistrationService, 
    private accreditationService: AccreditationService,
    private _dialog: MatDialog,
    private datePipe: DatePipe,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
    this.getGamesList();
    this.createAccreditationForm()
    // this.getTrackShirtSize()
    // this.getResposibleOrganization()
    // this.getRCList()

    // Below subscription is for queryParams and fetching entityList
    this.subscription.add(
      this.activatedRoute.queryParams.pipe(switchMap((params: Params) => {
        if (params?.['gameType'] && params?.['entity']) {
          this.entityLoader = true;
          return this.accreditationService.getEntityList(params['gameType'], params['entity']);
        } else if (params?.['gameType'] || params?.['entity']) {
          this.router.navigate(['/page-not-found']);
          return EMPTY;
        } else {
          this.accreditationForm.get('registering_for')?.setValue(null);
          this.accreditationForm.get('registering_for')?.enable();
          this.accreditationForm.get('entity')?.setValue(null);
          this.accreditationForm.get('entity')?.enable();
          return EMPTY;
        }
      })).subscribe(this.entityListCallbacks())
    );

    // this.accreditationForm.patchValue({
     
    //   imgPath: "",
    //   name: "Dsadsa",
    //   preferedName: "Asdsad",
    //   dob: "2023-10-26",
    //   gender: "M",
    //   address: "asdsasa sda",
    //   email: "dsd@gmail.com",
    //   mobile: "7838298988",
    //   fatherName: "Sdsa sdfdsf",
    //   motherName: "Sdfdsf",
    //   spouseName: "",
    //   tShirtSize: "S",
    //   responsibleOrg: "Rural Development Department",
    //   designation: "Dsfsdf",
    //   orgAdress: "dsfds",
    //   orgEmail: "sdfsf",
    //   orgPhone: "7444444444",
    //   document: "documents/Others\\b95e640a-2b24-485a-b8ab-7f6569dbccc7.jpg"
    
    // })
  }
  getGamesList(){
    this.mainLoader = true
    this._registrationService.gamesList().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(response:any)=>{
        this.mainLoader = false;
        this.gamesList = response.filter((item:any)=>item.id !==0)
      },
      error:(err)=>{
        this.mainLoader = false;
        console.error(err)
      }
    })
  }

  entityListCallbacks(isSelectChangeEvent: boolean = false) {
    return {
      next: (response: IEntityItem[]) => {
        if (response?.length) {
          if (!isSelectChangeEvent && response.length !== 1) {
            this.router.navigate(['/page-not-found']);
            return;
          }
          this.entityList = response;
          if (!isSelectChangeEvent) {
            const gametype: number | null = this.activatedRoute.snapshot.queryParams['gameType']
              ? +this.activatedRoute.snapshot.queryParams['gameType']
              : null;
            const entity: number | null = this.activatedRoute.snapshot.queryParams['entity']
              ? +this.activatedRoute.snapshot.queryParams['entity']
              : null;
            if (gametype !== null && entity !== null) {
              this.accreditationForm.get('registering_for')?.setValue(gametype);
              this.accreditationForm.get('registering_for')?.disable();
              // this.accreditationForm.get('entity')?.setValue(response[0].entityName);
              this.accreditationForm.get('entity')?.setValue(response[0].entityId);
              this.onEntityChange(response[0].entityId)
              this.accreditationForm.get('entity')?.disable();
            }
          }
        } else {
          if (!isSelectChangeEvent) {
            this.router.navigate(['/page-not-found']);
            return;
          }
          this.entityList = [];
        }
        this.entityLoader = false;
      },
      error: () => {
        this._alertService.swalPopError('Something went wrong!');
        this.entityLoader = false;
      }
    }
  }

  onGameTypeChange() {
    this.rcList = [];
    this.entityCityList = [];
    this.entityDisciplineList = [];
    const gameType: number = this.accreditationForm.get('registering_for')?.value;
    this.accreditationForm.get('entity')?.setValue(null);
    this.entityLoader = true;
    this.accreditationService.getEntityList(gameType, 0).pipe(first()).subscribe(this.entityListCallbacks(true));
  }
  onEntityChange(event:any) {
    this.accreditationForm.get('rdUserId')?.reset('')
    this.accreditationForm.get('entity_state')?.reset('')
    this.accreditationForm.get('entityCity')?.reset('')
    this.accreditationForm.get('entityDiscipline')?.reset('');
    this.rcList = [];
    this.entityCityList = [];
    this.entityDisciplineList = [];
    if(event!='' && event!=null){
      this.rcListLoader = true
      this.accreditationService.getEntityMappingList(event).subscribe({
        next:(response:any)=>{
          this.rcListLoader = false
          this.rcList = response.filter((item:any)=>item.entityType===46)
          this.entityStateList = response.filter((item:any)=>item.entityType===1005)
          this.entityCityList = response.filter((item:any)=>item.entityType===30001)
          this.entityDisciplineList = response.filter((item:any)=>item.entityType===20001)
          //this.rcList = response
        },
        error:(err)=>{
          this.rcListLoader = false;
          console.error(err);
        }
      })
    }

  }

  createAccreditationForm() {
    this.accreditationForm = this._fb.group({
      imgPath: ['', Validators.required],
      name: ['', Validators.required],
      // preferedName: ['', Validators.required],
      dob: ['', Validators.required],
      gender: ['', Validators.required],
      // address: ['', Validators.required],
      email: ['', Validators.compose([Validators.required, Validators.email])],
      mobile: ['', Validators.required],
      // fatherName: ['', Validators.required],
      // motherName: ['', Validators.required],
      // spouseName: [''],
      // tShirtSize: ['', Validators.required],
      registering_for:[null ,Validators.required],
      entity:[ null,Validators.required],
      orgName: ['', Validators.required],
      funcArea:[''],

      designation: ['', Validators.required],
      // orgAdress: ['', Validators.required],
      // orgEmail: ['', Validators.required],
      // orgPhone: ['', Validators.required],
      // document: ['', Validators.required],
      termsAndConditions: [false],
      rdUserId:['',Validators.required],
      entity_state:['',Validators.required],
      entityCity:['',Validators.required],
      entityDiscipline:['',Validators.required],
    })
  }

  // getRCList(){
  //   this.rcListLoader=true
  //   this.accreditationService.getMasterRCList(46).pipe(takeUntil(this.unsubscribe)).subscribe({
  //     next:(res:any)=>{
  //       this.rcList=res
  //       this.rcListLoader=false
  //     },
  //     error:()=>{
  //       this.rcListLoader=false
  //     }
  //   })
  // }

  // getTrackShirtSize() {
  //   this.mainLoader = true
  //   this._registrationService.trackShirtSize().pipe(takeUntil(this.unsubscribe)).subscribe({
  //     next: (res: any) => {
  //       this.mainLoader = false
  //       this.trackShirtSize = res
  //     },
  //     error: () => {
  //       this.mainLoader = false
  //     }
  //   })
  // }

  // checkValidCredential(data: any, type: string, formControlname: string) {
  //   if (type == '1') {
  //     if (data.length != 10) return
  //   } else if (type == '2') {
  //     if (!this.accreditationForm.get(`${formControlname}`)?.valid) return
  //   }
  //   this.mainLoader = true
  //   this._registrationService.isAlreadyRegistered(data, type).pipe(takeUntil(this.unsubscribe)).subscribe({
  //     next: (res: any) => {
  //       this.mainLoader = false
  //       if (!res) {
  //         //
  //       } else {
  //         if (type == '1') {
  //           this.accreditationForm.get(`${formControlname}`)?.setValue('')
  //           this._alertService.swalPopError('Mobile Number Already Exist.')
  //         } else if (type == '2') {
  //           this.accreditationForm.get(`${formControlname}`)?.setValue('')
  //           this._alertService.swalPopError('Email Already Exist.')
  //         }
  //       }
  //     },
  //     error: () => {
  //       this.mainLoader = false
  //     }
  //   })
  // }



  uploadDocument(files: any, type: any) {
    if (!files.length) return;
    if (['jpg', 'jpeg', 'png'].includes(this.verifyDocumentFileExtension(files[0]))) {
      if (files[0].size < 5000000) {
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", type == 'profile' ? `Profile/Others`: `documents/Others`);
        formData.append("uploadType", "1");
        this.fileInput.nativeElement.value = '';
        let imageUploadUrl: string
        this.mainLoader = true
        this._registrationService.uploadFile(formData).pipe(takeUntil(this.unsubscribe)).subscribe({
          next: (response: any) => {
            this.mainLoader = false
            if (response.isUploaded) {
              this._alertService.swalPopSuccess('File Uploaded');
              if (type == 'document') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.accreditationForm.get('document')?.setValue(imageUploadUrl)
              } else {
                imageUploadUrl = response.filedataList[0].filePath;
                this.accreditationForm.get('imgPath')?.setValue(imageUploadUrl)
                this.profilePicUrl = environment.fileUrl + imageUploadUrl
              }

              // this.profilePicUrl=environment.fileUrl+imageUploadUrl;
            } else {
              // this.profilePicUrl=''
              this._alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error: () => {
            this.mainLoader = false
          }
        })
      } else {
        this.fileInput.nativeElement.value = '';
        this._alertService.swalPopError("File Size must be less than 5mb.")
      }
    } else {
      this.fileInput.nativeElement.value = '';
      this._alertService.swalPopError('File Format Not Supported.')
    }
  }

  verifyDocumentFileExtension(file: any) {
    var fileIndex = file.name.lastIndexOf(".") + 1;
    var fileExtension = file.name.substr(fileIndex, file.name.length).toLowerCase();
    return fileExtension;
  }

  verifyOtp() { 
    if(this.rcList.length ==0){

      this.accreditationForm.get('rdUserId')?.setValue(0)
    }
    if(this.entityStateList.length ==0){

      this.accreditationForm.get('entity_state')?.setValue(0)
    }
    if(this.entityCityList.length ==0){

      this.accreditationForm.get('entityCity')?.setValue(0)
    }
    if(this.entityDisciplineList.length ==0){

      this.accreditationForm.get('entityDiscipline')?.setValue(0)
    }
    this.accreditationForm.markAllAsTouched();
    this.mainLoader = true
    if(!this.accreditationForm.valid){
      this._alertService.swalPopError("Please Fill Required Fields!!")
      this.mainLoader = false
      this.accreditationForm.markAllAsTouched()
      return
    }
   else if (this.accreditationForm.get('document')?.value == '') {
      this._alertService.swalPopError("Please Upload Document.")
      this.mainLoader = false
      return
    }

    // this.submitForm()
    this.accreditationForm.get('dob')?.setValue(this.datePipe.transform(this.accreditationForm.get('dob')?.value, 'yyyy-MM-dd'))
                  //save api
            this.getRegsiter()
  
    // forkJoin(
    //   // as of RxJS 6.5+ we can use a dictionary of sources
    //   {
    //     mobile: this._registrationService.isAlreadyRegistered(this.accreditationForm.value.mobile, '1'),
    //     Email: this._registrationService.isAlreadyRegistered(this.accreditationForm.value.email, '2'),
    //   }
    // )
    //   // { google: object, microsoft: object, users: array }
    //   .subscribe({
    //     next: value => this.validateObject = value,

    //     complete: () => {
    //       if (this.validateObject?.mobile) {
    //         this._alertService.swalPopWarning('Mobile number already registered!!')
    //       }
    //       else if (this.validateObject?.Email) {
    //         this._alertService.swalPopWarning('Email already exists!!')
    //       }
          
    //       else {
            
    //         this.submitForm()
    //       }

    
    //     },
    //     error: () =>{
    //       this._alertService.swalPopWarning('Something went wrong!!')
    //       this.mainLoader = false
    //     },
      
    //   })
  }


  ngOnDestroy() {
    this.unsubscribe.complete();
    this.subscription.unsubscribe();
  }

  submitForm() {
    if (
      this.accreditationForm.valid &&
      this.accreditationForm.get('registering_for')?.value !== null &&
      this.accreditationForm.get('entity')?.value !== null
      ) {
      // this.mainLoader = false
      this._registrationService.generateRegistrationOtp(this.accreditationForm.get('mobile')?.value, '1').pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (res: any) => {
 
          var data = this.accreditationForm.get('mobile')?.value
          var type = '1'
          var data = this.accreditationForm.value.mobile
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

             this.mainLoader = false
            dialogRef.afterClosed().subscribe({
              next: (res: any) => {
                if (res == undefined) {
                  if (type == '1') 
                  // this.accreditationForm.get('mobile')?.disable()

                  this.accreditationForm.get('dob')?.setValue(this.datePipe.transform(this.accreditationForm.get('dob')?.value, 'yyyy-MM-dd'))
                  //save api
            this.getRegsiter()

                } else {

                  this.accreditationForm.get('mobile')?.setValue('')
                  this._alertService.swalPopError('Mobile Not Verified.')
                }

              }
            })



          }
          else {
            this.mainLoader = false
            this._alertService.swalPopError('Invalid Credential!')
          }
        }, error: () => {
          this.mainLoader = false
        }
      })
    }

  }



  getRegsiter() {
    // this.mainLoader = true
    
    let payLoads = {
      profile_pic_path: this.getFormValue('imgPath'),
      first_name: this.getFormValue('name'),
      // preferred_name_accr: this.getFormValue('preferedName'),
      preferred_name_accr: '',
      date_of_birth: this.getFormValue('dob'),
      gender: this.getFormValue('gender'),
      // comm_address: this.getFormValue('address'),
      comm_address: '',
      email_id: this.getFormValue('email'),
      phone_no: this.getFormValue('mobile'),
      // father_name: this.getFormValue('fatherName'),
      father_name: '',
      // mother_name: this.getFormValue('motherName'),
      mother_name: '',
      // spouse_name: this.getFormValue('spouseName'),
      spouse_name: '',
      // tshirt_size: this.getFormValue('tShirtSize'),
      tshirt_size: '',
      responsible_organisation: this.getFormValue('orgName'),
      accr_function_name: this.getFormValue('designation'),
      // sub_function_address: this.getFormValue('orgAdress'),
      sub_function_address:'',
      // sub_function_email_id: this.getFormValue('orgEmail'),
      sub_function_email_id:'',
      // sub_function_phone_no: this.getFormValue('orgPhone'),
      sub_function_phone_no: '',
      // upload_doc_path: this.getFormValue('document'),
      upload_doc_path:'',
      // registering_for: this.getFormValue('registering_for'),
      entity: +this.getFormValue('entity'),
      functionalarea:this.getFormValue('funcArea'),
      rc_userId:+this.accreditationForm.get('rdUserId')?.value,
      entity_city:+this.getFormValue('entityCity'),
      entity_dicipline:+this.getFormValue('entityDiscipline'),
      entity_state:+this.getFormValue('entity_state'),
    }
    this.accreditationService.registerAccerdation(payLoads).subscribe({
      next: (res: any) => {
        if (res?.code == 200 ) {
          this.mainLoader = false
          if(res.status!='error'){
            this.accreditationForm.get('rdUserId')?.reset('')
            this.accreditationForm.get('entityCity')?.reset('')
            this.accreditationForm.get('entityDiscipline')?.setValue('');
            this._alertService.swalPopSuccess('Accreditation Registered Successfully!!');            
            this.resetForm();
          }else if(res.status=='error'){
            this._alertService.swalPopError('Please Select Entity.')
          }

          // Swal.fire({
          //   // confirmButtonText:'Click here to continue',
          //   confirmButtonText: 'CLOSE',
          //   customClass: {
          //     container: 'swal2-htmlcontainer-volunteer',
          //     htmlContainer: 'htmlcontainer-volunteer',
          //     popup: 'swal2-show-volunteer',
          //     confirmButton: 'btn btn-primary btn-blue btn-custom'
          //   },
          //   html: '<h3 class="mb-0">Accreditation Registered Successfully.</h3>' +
          //     `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
          //     `<p class="mb-0">
          //   <table>
          //   <tr>
          //   <td><strong>Accreditation's Name : </strong></td>
          //   <td>${this.getFormValue('name')}</td>
          //   </tr>
          //   <tr>
          //   <td><strong>Accreditation ID (Identification Number) :  </strong></td>
          //   <td>${res?.data}</td>
          //   </tr>
          //   <tr>
          //   <td colspan="2" > <hr style="margin:0px; padding:0px;"></td>
          //   </tr>
          //   </table
          //   </p>`,
          //   buttonsStyling: false,
          //   allowOutsideClick: false,
          //   allowEscapeKey: false,
          // }).then((resultthen: any) => {
          //   if (resultthen.isConfirmed) {

          //     this.resetForm()

          //   }
          // })
        }
        else {
          this.mainLoader = false;
          this._alertService.swalPopWarning('Something went wrong!!')
        }
      }, 
      error: () => {
        this.mainLoader = false;
        this._alertService.swalPopWarning('Something went wrong!!')
      }
    })
  }


  getFormValue(field: string) {
    return this.accreditationForm.get(field)?.value
  }

  resetForm() {
      const gametype = this.accreditationForm.get('registering_for')?.disabled 
        ? this.accreditationForm.get('registering_for')?.value 
        : null;

      const entity = this.accreditationForm.get('entity')?.disabled
        ? this.accreditationForm.get('entity')?.value
        : null;

      this.accreditationForm.reset();
      this.profilePicUrl = '';
      if (this.accreditationForm.get('entity')?.enabled){ 
      this.entityList = [];
      this.entityStateList = [];
      this.entityCityList = [];
      this.entityDisciplineList = [];
      }
      this.accreditationForm.patchValue({
        imgPath: "",
        name: "",
        // preferedName: "",
        dob: "",
        gender: "",
        // address: "",
        email: "",
        mobile: "",
        // fatherName: "",
        // motherName: "",
        // spouseName: '',
        // tShirtSize: "",
        orgName: "",
        designation: "",
        // orgAdress: "",
        // orgEmail: "",
        // orgPhone: "",
        // document: "",
        registering_for: gametype,
        entity: entity,
        funcArea:"",
        rdUserId:"",
        entityDiscipline:"",
        entity_state:"",
        entityCity:"",
        termsAndConditions: false
      })
  }


  // getResposibleOrganization(){
    
  //   this.accreditationService.getOrganization().subscribe((res: any) => {
  //     if (res?.length > 0) {
  //       this.mainLoader = false
  //       this.responsibleOrganization = res
       
  //     } else {
  //       this.mainLoader = false;
  //       this._alertService.swalPopWarning('Something went wrong!!')
  //     }
  //   }, (error) => {
  //     this.mainLoader = false;
  //     this._alertService.swalPopWarning('Something went wrong!!')
  //   })
  
  // }

}
