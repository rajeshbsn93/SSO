import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { RegistrationService } from '../services/registration.service';
import { AlertService } from '../services/alert.service';
import { environment } from 'src/environments/environment';
import { OtpVerificationComponent } from '../otpVerification/otpVerification.component';
import { EncryptionService } from '../services/encryption.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MaterialModule } from '../material.module';
import { CommonModule, DatePipe } from '@angular/common';
import { LoaderComponent } from '../loader/loader.component';
import { MomentDateAdapter } from '@angular/material-moment-adapter';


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
  selector: 'app-volunteerRegistration',
  templateUrl: './volunteerRegistration.component.html',
  styleUrls: ['./volunteerRegistration.component.scss'],
  // standalone:true,
  // imports:[MaterialModule,ReactiveFormsModule,CommonModule,LoaderComponent,MatDialogModule],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE]},
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ]
})
export class VolunteerRegistrationComponent implements OnInit, OnDestroy {

  profilePicUrl!:string
  pantSizeList:any
  trackShirtSize:any
  fileUrl=environment.fileUrl
  todayDate:any
  todayMinDate:any

  volunteerForm!:FormGroup
  mainLoader:Boolean=false
  mainLoader1:Boolean=false
  mainLoader2:Boolean=false

  unsubscribe: Subject<any> = new Subject();

  constructor(private _fb:FormBuilder,private _registrationService:RegistrationService,private _router:Router,
    private _alertService:AlertService,private _encryptionService:EncryptionService,private _dialog:MatDialog,
    private datePipe: DatePipe) { }

  ngOnInit() {
    this.getDate()
    this.createVolunteerForm()
    this.getTrackShirtSize()
    // this.getPantSize()
    if(this.volunteerForm.get('registering_for')?.value=='Khelo India Winter Games'){
      // this.volunteerForm.get('game_City')?.setValue('Delhi')
    }
  }

  getDate(){
    this.mainLoader2=true
    this._registrationService.getDateFromServer().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(date:any)=>{
        this.mainLoader2=false
        this.todayDate=date
        this.todayMinDate=new Date(this.todayDate)
      },
      error:()=>{
        this.mainLoader2=false
      }
    })
  }

  createVolunteerForm(){
    this.volunteerForm=this._fb.group({
      volunteer_type:['N',Validators.required],
      volunteer_image_path:[''],
      volunteer_name:['',Validators.required],
      date_of_birth:['',Validators.required],
      email_id:['',Validators.compose([Validators.email])],
      phone_no:['',Validators.compose([Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")])],
      gender:['',Validators.required],
      comm_address:['',Validators.required],
      institute_name:['',Validators.required],
      institute_email_id:['',Validators.compose([Validators.required,Validators.email])],
      institute_phone_no:['',Validators.required],
      institute_address:['',Validators.required],
      upload_doc_path:[''],
      prev_certificate_path:[''],
      is_guilty:['',Validators.required],
      guilty_reason:[''],
      is_involved_child_crime:['',Validators.required],
      involved_in_child_crime:[''],
      is_drug_problem:['',Validators.required],
      problems_with_drugs_alcohol:[''],
      reason_to_get_volunteer:[''],
      registering_for:['',Validators.required],
      // Is_Regis_for_Khelo_India:['',Validators.required],
      // Is_Regis_for_Paralympic:['',Validators.required],
      game_City:['',Validators.required],
      tshirt_size:['',Validators.required],
      track_suit_size:['',Validators.required],
      bank_account_number:[''],
      ifsc_code:['',],
      bank_name:['',],
      pancard_number:['',Validators.compose([Validators.pattern("[a-zA-Z]{5}[0-9]{4}[a-zA-Z]{1}")])],
      cancelled_cheque_upload:[''],
      isSucess:['',Validators.required],
      sportdetailid:[0],
      roleId:[0]
    })
  }

  getTrackShirtSize(){
    this.mainLoader1=true
    this._registrationService.trackShirtSize().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader1=false
        this.trackShirtSize=res
      },
      error:()=>{
        this.mainLoader1=false
      }
    })
  }

  // getPantSize(){
  //   this.mainLoader2=true
  //   this._registrationService.pantSize().pipe(takeUntil(this.unsubscribe)).subscribe({
  //     next:(res:any)=>{
  //       this.mainLoader2=false
  //       this.pantSizeList=res
  //     },
  //     error:()=>{
  //       this.mainLoader2=false
  //     }
  //   })
  // }

  isRadioButtonChange(toCheckControl:any,toDisableEnableControl:any){
    if(this.volunteerForm.get(`${toCheckControl}`)?.value=='0'){
      this.volunteerForm.controls[`${toDisableEnableControl}`].clearValidators();
      this.volunteerForm.get(`${toDisableEnableControl}`)?.disable()
    }else if(this.volunteerForm.get(`${toCheckControl}`)?.value=='1') {
      this.volunteerForm.controls[`${toDisableEnableControl}`].setValidators([Validators.required]);
      this.volunteerForm.get(`${toDisableEnableControl}`)?.enable()
    }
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
              this.volunteerForm.get('volunteer_image_path')?.setValue(imageUploadUrl)
              this.profilePicUrl=environment.fileUrl+imageUploadUrl;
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

  uploadAadhar(files:any){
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
              this.volunteerForm.get('upload_doc_path')?.setValue(imageUploadUrl)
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

  previousVolunterDocument(files:any){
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
              this.volunteerForm.get('prev_certificate_path')?.setValue(imageUploadUrl)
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
        this._alertService.swalPopError("File Size must be less than 5mb.")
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
              this.volunteerForm.get('cancelled_cheque_upload')?.setValue(imageUploadUrl)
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

  check(){
    Swal.fire({
      // confirmButtonText:'Click here to continue',
      confirmButtonText:'CLOSE',
      customClass:{
        container: 'swal2-htmlcontainer-volunteer',
        htmlContainer: 'htmlcontainer-volunteer',
        popup: 'swal2-show-volunteer',
        confirmButton: 'btn btn-primary btn-blue btn-custom'
      },
      html:'<h3 class="mb-0">Volunteer Registered Successfully.</h3>'  +
      `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
      `<p class="mb-0">
      <table>
      <tr>
      <td><strong>Volunteer Name : </strong></td>
      <td>${this.volunteerForm.get('volunteer_name')?.value}</td>
      </tr>
      <tr>
      <td><strong>NSRS ID (Identification Number) :  </strong></td>
      <td>${54}</td>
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
        this._router.navigate(['/login'])
      }        
    })
  }

  checkValidCredential(data:any,type:string,formControlname:string){
    if(type=='1'){
      if(data.length!=10) return 
    }else if(type=='2'){
      if(!this.volunteerForm.get(`${formControlname}`)?.valid) return
    }
    this.mainLoader=true
    this._registrationService.isAlreadyRegistered(data,type).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(!res){
          if(type=='1'){
            // this._registrationService.generateRegistrationOtp(data,type).pipe(takeUntil(this.unsubscribe)).subscribe({
            //   next:(res:any)=>{
            //     if(res>0){
            //       const dialogRef = this._dialog.open(OtpVerificationComponent,{
            //         // width:'5000px',
            //         width:'500px',
            //         // width:'500px',
            //         // height:'auto',
            //         data:{data,type,res},
            //         autoFocus: false,
            //         // panelClass:'commonDialogBox',
            //         disableClose: true 
            //       });
            //       dialogRef.afterClosed().subscribe({
            //         next:(res:any)=>{
            //           if(res==undefined){
            //             if(type=='1') this.volunteerForm.get(`${formControlname}`)?.disable()
            //             // if(type=='2') this.volunteerForm.get(`${formControlname}`)?.disable()
            //             this._alertService.swalPopSuccess("Verified Successfully!")
            //           }else{
            //             if(type=='1'){
            //               this.volunteerForm.get(`${formControlname}`)?.setValue('')
            //               this._alertService.swalPopError('Mobile Not Verified.')
            //             }
            //             // else if(type=='2'){
            //             //   this.volunteerForm.get(`${formControlname}`)?.setValue('')
            //             //   this._alertService.swalPopError('Email Not Verified.')
            //             // }
            //           }
            //         }
            //       })
            //     }else{
            //       this._alertService.swalPopError('Invalid Credential!')
            //     }
            //   }
            // })
          }
          // this._registrationService.generateRegistrationOtp(this._encryptionService.encryptionAES(data),type).pipe(takeUntil(this.unsubscribe)).subscribe({
        }else{
          if(type=='1'){
            this.volunteerForm.get(`${formControlname}`)?.setValue('')
            this._alertService.swalPopError('Mobile Number Already Exist.')
          }else if(type=='2')  {
            this.volunteerForm.get(`${formControlname}`)?.setValue('')
            this._alertService.swalPopError('Email Already Exist.')
          }
        }
      },
      error:()=>{
        this.mainLoader=false
      }
    })
  }

  //static city list dropdown 
  // cityList:any=[{
  //   key:'Delhi',value:'Delhi'
  // }]

  //for winter games
  cityList:any=[
   
  ]
  // {key:'Leh',value:'Leh'},
  // {key:'Gulmarg',value:'Gulmarg'}

  //on change of games city drop should automatically selected
  gamesChange(games:any){
    this.volunteerForm.get('game_City')?.setValue('')
    if(games=='Not Applicable'){
      this.cityList=[
        {key:'Not Applicable',value:'Not Applicable'},
      ]
      this.volunteerForm.get('game_City')?.setValue('Not Applicable')
    }
    if(games=='Khelo India Winter Games'){
      this.cityList=[
        {key:'Leh',value:'Leh'},
        {key:'Gulmarg',value:'Gulmarg'}
    ]
      // this.volunteerForm.get('game_City')?.setValue('Delhi')
    }
    if(games == 'Khelo India Youth Games'){
      this.cityList=[
        {key:'Patna',value:'Patna'},
        {key:'Rajgir',value:'Rajgir'},
        {key:'Gaya',value:'Gaya'},
        {key:'Bhagalpur',value:'Bhagalpur'},
        {key:'Begusarai',value:'Begusarai'},
        {key:'Delhi',value:'Delhi'},

    ]
    // this.volunteerForm.get('game_City')?.setValue('all')
    }
    if(games=='Khelo India University Games'){
      this.cityList=[
          // {key:'Assam',value:'Assam'},
          // {key:'Arunachal Pradesh',value:'Arunachal Pradesh'},
          // {key:'Meghalaya',value:'Meghalaya'},
          // {key:'Mizoram',value:'Mizoram'},
          // {key:'Sikkim',value:'Sikkim'},
          // {key:'Nagaland',value:'Nagaland'},
          // {key:'Tripura',value:'Tripura'},
          {key:'Ajmer',value:'Ajmer'},
          {key:'Bharatpur',value:'Bharatpur'},
          {key:'Bikaner',value:'Bikaner'},
          {key:'Jaipur',value:'Jaipur'},
          {key:'Udaipur',value:'Udaipur'},
          {key:'Jodhpur',value:'Jodhpur'},
          {key:'Kota',value:'Kota'},
      ]
    }
    if(games=='Khelo India Para Games'){
      this.cityList=[
          {key:'Delhi',value:'Delhi'},
      ]
    }
    if(games=='Khelo India Beach Games'){
      this.cityList=[
        {key:'Diu',value:'Diu'},
      ]
    }
    if(games=='Khelo India Water Games'){
      this.cityList=[
        {key:'Srinagar',value:'Srinagar'},
      ]
    }
    if(games=='Khelo India Tribal Games'){
      this.cityList=[
        {key:'Raipur',value:'Raipur'},
        {key:'Jagdalpur',value:'Jagdalpur'},
        {key:'Surguja',value:'Surguja'},
      ]
    }
    if(games == ''){
      this.cityList=[
    ]
    }
  }

  bankBranchName:any=''

  // function to call api to get BANK Details from IFSC CODE 
  getBankDetails(ifscCode:any){
    if(ifscCode==''){
      this.volunteerForm.get('bank_account_number')?.setValidators([Validators.nullValidator])
      this.volunteerForm.get('bank_account_number')?.reset('')
      this.volunteerForm.get('bank_name')?.reset('')
      this.bankBranchName = ''
      this.volunteerForm.get('bank_account_number')?.updateValueAndValidity();
      return
    }
    this.mainLoader=true
    this._registrationService.getBankDetails(ifscCode).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(res){
          this.volunteerForm.get('bank_account_number')?.setValidators([Validators.required])
          this.volunteerForm.get('bank_account_number')?.updateValueAndValidity();
          this.bankBranchName=res.bank_branch
          this.volunteerForm.get('bank_name')?.setValue(res.bank_name)
        }else{
          this.volunteerForm.get('ifsc_code')?.reset('')
          this.volunteerForm.get('bank_account_number')?.reset('')
          this.volunteerForm.get('bank_name')?.reset('')
          this.bankBranchName = ''
          this._alertService.swalPopError('Invalid IFSC Code.')
        }
      },
      error:()=>{
        this.mainLoader=false
      }
    })
  }

  // save of volunteer form by verifying mobile number with otp confirmation
  saveVolunterRegistration(){
    // console.log(this.volunteerForm.value)
    this.volunteerForm.markAllAsTouched()

    if(!this.volunteerForm.get('isSucess')?.value){
      this._alertService.swalPopError('Please Check Terms and Conditions')
      return
    }
    if(this.volunteerForm.get('date_of_birth')?.value){
      var date=this.todayDate.split(' ')[0]
      const dob:any=this.datePipe.transform(this.volunteerForm.get('date_of_birth')?.value,'MM/dd/yyyy')
      const date1:any = new Date(dob);
      const date2:any = new Date(date);
      const diffTime = Math.abs(date2 - date1);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      // console.log(diffTime + " milliseconds");
      // console.log(diffDays + " days");

      if(this.todayDate==undefined){
        this._alertService.swalPopError('Something Went Wrong. Please Try Again!')
        return
      }
    
      if(diffDays<6570){
        this._alertService.swalPopWarning('Age must be greater than 18.')
        return 
      }
    }else{
      return 
    }
  
    // this.volunteerForm.markAllAsTouched()
    if(this.volunteerForm.get('volunteer_image_path')?.value==''){
      this._alertService.swalPopError("Please Upload Profile Pic.")
      return
    }
    if(this.volunteerForm.get('upload_doc_path')?.value==''){
      this._alertService.swalPopError('Please Upload Document.')
      return
    }
    // if(this.volunteerForm.get('prev_certificate_path')?.value==''){
    //   this._alertService.swalPopError('Please Upload Previous Volunteer Document.')
    //   return
    // }
    // if(this.volunteerForm.get('cancelled_cheque_upload')?.value==''){
    //   this._alertService.swalPopError('Please Upload Cancelled Cheque.')
    //   return
    // }

    

    if(this.volunteerForm.get('phone_no')?.value!='' && this.volunteerForm.valid){
      this.mainLoader=true
      this._registrationService.generateRegistrationOtp(this.volunteerForm.get('phone_no')?.value,'1').pipe(takeUntil(this.unsubscribe)).subscribe({
        next:(res:any)=>{
          this.mainLoader=false
          var data=this.volunteerForm.get('phone_no')?.value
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
                  if(type=='1') this.volunteerForm.get('phone_no')?.disable()
                  // if(type=='2') this.volunteerForm.get(`${formControlname}`)?.disable()
                  // this._alertService.swalPopSuccess("Verified Successfully!")
                  //OTP Verified Now save of Volunteer Registration
                  this.volunteerForm.get('date_of_birth')?.setValue( this.datePipe.transform(this.volunteerForm.get('date_of_birth')?.value, 'yyyy-MM-dd'))
                  if(this.volunteerForm.get('gender')?.value=='M' || this.volunteerForm.get('gender')?.value=='F'){
                    this.mainLoader=true
                    this._registrationService.saveVolunteerRegistration(this.volunteerForm.getRawValue()).pipe(takeUntil(this.unsubscribe)).subscribe({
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
                            html:'<h3 class="mb-0">Volunteer Registered Successfully.</h3>'  +
                            `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
                            `<p class="mb-0">
                            <table>
                            <tr>
                            <td><strong>Volunteer Name : </strong></td>
                            <td>${this.volunteerForm.get('volunteer_name')?.value}</td>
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
                    this.volunteerForm.get('phone_no')?.setValue('')
                    this._alertService.swalPopError('Mobile Not Verified.')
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
      if(this.volunteerForm.get('phone_no')?.value==''){
        this._alertService.swalPopError('Please Enter Your Mobile Number.')
      }else if(!this.volunteerForm.valid){
        this.volunteerForm.markAllAsTouched()
      }
    }
  }


  ngOnDestroy(){
    this.unsubscribe.complete()
  }

}
