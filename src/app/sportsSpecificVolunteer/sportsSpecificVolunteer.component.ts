import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_LOCALE, MAT_DATE_FORMATS } from '@angular/material/core';
import { FORMAT } from '../technicalOfficial/technicalOfficial.component';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RegistrationService } from '../services/registration.service';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AlertService } from '../services/alert.service';
import Swal from 'sweetalert2';
import { OtpVerificationComponent } from '../otpVerification/otpVerification.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-sportsSpecificVolunteer',
  templateUrl: './sportsSpecificVolunteer.component.html',
  styleUrls: ['./sportsSpecificVolunteer.component.scss'],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE]},
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ]
})
export class SportsSpecificVolunteerComponent implements OnInit {

  mainLoader:Boolean=false
  mainLoader1:Boolean=false
  mainLoader2:Boolean=false
  mainLoader3:Boolean=false

  profilePicUrl!:string
  pantSizeList:any
  trackShirtSize:any
  fileUrl=environment.fileUrl
  todayDate:any
  todayMinDate:any

  sportSpecificForm!:FormGroup
  sportMasterList:any
  sportList:any
  paraSportList:any
  deafSportList:any
  
  unsubscribe: Subject<any> = new Subject();

  constructor(private _fb:FormBuilder,private _registrationService:RegistrationService,private _alertService:AlertService,
    private datePipe: DatePipe,private _dialog:MatDialog) { }

  ngOnInit() {
    this.getDate()
    this.createSportSpecificForm()
    this.getSportList()
    this.getParaSportList()
    this.getDeafSportList()
    this.getTrackShirtSize()
    if(this.sportSpecificForm.get('registering_for')?.value=='Khelo India Winter Games'){
      // this.sportSpecificForm.get('game_City')?.setValue('Delhi')
    }
  }

  createSportSpecificForm(){
    this.sportSpecificForm=this._fb.group({
      volunteer_type:['S',Validators.required],
      volunteer_image_path:[''],
      volunteer_name:['',Validators.required],
      date_of_birth:['',Validators.required],
      email_id:['',Validators.compose([Validators.email])],
      phone_no:['',Validators.compose([Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")])],
      gender:['',Validators.required],
      sportType:['',Validators.required],
      sportdetailid:['',Validators.required],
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
      bank_account_number:['',Validators.required],
      ifsc_code:['',Validators.required],
      bank_name:['',Validators.required],
      pancard_number:['',Validators.compose([Validators.required,Validators.pattern("[a-zA-Z]{5}[0-9]{4}[a-zA-Z]{1}")])],
      cancelled_cheque_upload:['',Validators.required],
      isSucess:['',Validators.required],
      roleId:[0]
    })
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

  getSportList(){
    this.mainLoader1=true
    this._registrationService.SportList().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader1=false
        this.sportMasterList=res
      },
      error:()=>{
        this.mainLoader1=false
      }
    })
  }

  getTrackShirtSize(){
    this.mainLoader3=true
    this._registrationService.trackShirtSize().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader3=false
        this.trackShirtSize=res
      },
      error:()=>{
        this.mainLoader3=false
      }
    })
  }

  getParaSportList(){
    this._registrationService.getParaSportList().subscribe((res:any)=>this.paraSportList=res);
  }
  getDeafSportList(){
    this._registrationService.getDeafSportList().subscribe((res:any)=>this.deafSportList=res);
  }

  verifyDocumentFileExtension(file:any){
    var fileIndex = file.name.lastIndexOf(".") + 1;
    var fileExtension = file.name.substr(fileIndex, file.name.length).toLowerCase();
    return fileExtension;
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
              this.sportSpecificForm.get('volunteer_image_path')?.setValue(imageUploadUrl)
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

  checkValidCredential(data:any,type:string,formControlname:string){
    if(type=='1'){
      if(data.length!=10) return 
    }else if(type=='2'){
      if(!this.sportSpecificForm.get(`${formControlname}`)?.valid) return
    }
    this.mainLoader=true
    this._registrationService.isAlreadyRegistered(data,type).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(!res){
          if(type=='1'){}
          // this._registrationService.generateRegistrationOtp(this._encryptionService.encryptionAES(data),type).pipe(takeUntil(this.unsubscribe)).subscribe({
        }else{
          if(type=='1'){
            this.sportSpecificForm.get(`${formControlname}`)?.setValue('')
            this._alertService.swalPopError('Mobile Number Already Exist.')
          }else if(type=='2')  {
            this.sportSpecificForm.get(`${formControlname}`)?.setValue('')
            this._alertService.swalPopError('Email Already Exist.')
          }
        }
      },
      error:()=>{
        this.mainLoader=false
      }
    })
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
              this.sportSpecificForm.get('upload_doc_path')?.setValue(imageUploadUrl)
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
              this.sportSpecificForm.get('prev_certificate_path')?.setValue(imageUploadUrl)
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

  isRadioButtonChange(toCheckControl:any,toDisableEnableControl:any){
    if(this.sportSpecificForm.get(`${toCheckControl}`)?.value=='0'){
      this.sportSpecificForm.controls[`${toDisableEnableControl}`].clearValidators();
      this.sportSpecificForm.get(`${toDisableEnableControl}`)?.disable()
    }else if(this.sportSpecificForm.get(`${toCheckControl}`)?.value=='1') {
      this.sportSpecificForm.controls[`${toDisableEnableControl}`].setValidators([Validators.required]);
      this.sportSpecificForm.get(`${toDisableEnableControl}`)?.enable()
    }
  }

  //static city list dropdown 
  // cityList:any=[{
  //   key:'Delhi',value:'Delhi'
  // }]

  //city list for winter games
  cityList:any=[
 
  ]
  // {key:'Leh',value:'Leh'},
  // {key:'Gulmarg',value:'Gulmarg'}

  //on change of games city drop should automatically selected
  gamesChange(games:any){
    this.sportSpecificForm.get('game_City')?.setValue('')
    if(games=='Not Applicable'){
      this.cityList=[
        {key:'Not Applicable',value:'Not Applicable'},
      ]
      this.sportSpecificForm.get('game_City')?.setValue('Not Applicable')
    }
    if(games=='Khelo India Winter Games'){
      // this.cityList=[{
      //   key:'Delhi',value:'Delhi'
      // }]
      this.cityList=[
        {key:'Leh',value:'Leh'},
        {key:'Gulmarg',value:'Gulmarg'}
      ]
      // this.sportSpecificForm.get('game_City')?.setValue('Delhi')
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
      // this.sportSpecificForm.get('game_City')?.setValue('all')
    }
    if(games=='Khelo India University Games'){
      this.cityList=[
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
    if(games == 'Khelo India Beach Games'){
      this.cityList=[
        {key:'Diu',value:'Diu'},
    ]
    }
    if(games == 'Khelo India Water Games'){
      this.cityList=[
        {key:'Srinagar',value:'Srinagar'},
    ]
    }
    if(games == 'Khelo India Tribal Games'){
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
      return
    }
    this.mainLoader=true
    this._registrationService.getBankDetails(ifscCode).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(res){
          this.bankBranchName=res.bank_branch
          this.sportSpecificForm.get('bank_name')?.setValue(res.bank_name)
        }else{
          this._alertService.swalPopError('Invalid IFSC Code.')
        }
      },
      error:()=>{
        this.mainLoader=false
      }
    })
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
              this.sportSpecificForm.get('cancelled_cheque_upload')?.setValue(imageUploadUrl)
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


  sportTypeChange(){
    this.sportSpecificForm.get('sportDetailId')?.reset()
    if(this.sportSpecificForm.get('sportType')?.value=='para'){
      this.sportList=this.paraSportList
    }else if(this.sportSpecificForm.get('sportType')?.value=='Deaf'){    
      this.sportList=this.deafSportList  
    }
    else if(this.sportSpecificForm.get('sportType')?.value=='general'){
      this.sportList=this.sportMasterList
    }
    else{
      this.sportList=[]
    }
  }

  // save of volunteer form by verifying mobile number with otp confirmation
  saveVolunterRegistration(){
    this.sportSpecificForm.markAllAsTouched()

    if(!this.sportSpecificForm.get('isSucess')?.value){
      this._alertService.swalPopError('Please Check Terms and Conditions')
      return
    }
    //commented by Rajesh and suggesion by omendra
    // if(this.sportSpecificForm.get('date_of_birth')?.value){
    //   var date=this.todayDate.split(' ')[0]
    //   const dob:any=this.datePipe.transform(this.sportSpecificForm.get('date_of_birth')?.value,'MM/dd/yyyy')
    //   const date1:any = new Date(dob);
    //   const date2:any = new Date(date);
    //   const diffTime = Math.abs(date2 - date1);
    //   const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    //   // console.log(diffTime + " milliseconds");
    //   // console.log(diffDays + " days");

    //   if(this.todayDate==undefined){
    //     this._alertService.swalPopError('Something Went Wrong. Please Try Again!')
    //     return
    //   }
    
    //   if(diffDays<6570){
    //     this._alertService.swalPopWarning('Age must be greater than 18.')
    //     return 
    //   }
    // }else{
    //   if(this.sportSpecificForm.get('date_of_birth')?.value==''){
    //     this._alertService.swalPopError('Invalid Date of Birth.')
    //   }
    //   return 
    // }
  
    // this.volunteerForm.markAllAsTouched()
    if(this.sportSpecificForm.get('volunteer_image_path')?.value==''){
      this._alertService.swalPopError("Please Upload Profile Pic.")
      return
    }
    if(this.sportSpecificForm.get('upload_doc_path')?.value==''){
      this._alertService.swalPopError('Please Upload Document.')
      return
    }
    // if(this.volunteerForm.get('prev_certificate_path')?.value==''){
    //   this._alertService.swalPopError('Please Upload Previous Volunteer Document.')
    //   return
    // }
    if(this.sportSpecificForm.get('cancelled_cheque_upload')?.value==''){
      this._alertService.swalPopError('Please Upload Cancelled Cheque.')
      return
    }

    

    if(this.sportSpecificForm.get('phone_no')?.value!='' && this.sportSpecificForm.valid){
      this.mainLoader=true
      this._registrationService.generateRegistrationOtp(this.sportSpecificForm.get('phone_no')?.value,'1').pipe(takeUntil(this.unsubscribe)).subscribe({
        next:(res:any)=>{
          this.mainLoader=false
          var data=this.sportSpecificForm.get('phone_no')?.value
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
                  if(type=='1') this.sportSpecificForm.get('phone_no')?.disable()
                  // if(type=='2') this.volunteerForm.get(`${formControlname}`)?.disable()
                  // this._alertService.swalPopSuccess("Verified Successfully!")
                  //OTP Verified Now save of Volunteer Registration
                  this.sportSpecificForm.get('date_of_birth')?.setValue( this.datePipe.transform(this.sportSpecificForm.get('date_of_birth')?.value, 'yyyy-MM-dd'))
                  if(this.sportSpecificForm.get('gender')?.value=='M' || this.sportSpecificForm.get('gender')?.value=='F'){
                    this.mainLoader=true
                    this._registrationService.saveVolunteerRegistration(this.sportSpecificForm.getRawValue()).pipe(takeUntil(this.unsubscribe)).subscribe({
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
                            html:'<h3 class="mb-0">Sport Specific Volunteer Registered Successfully.</h3>'  +
                            `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
                            `<p class="mb-0">
                            <table>
                            <tr>
                            <td><strong> Name : </strong></td>
                            <td>${this.sportSpecificForm.get('volunteer_name')?.value}</td>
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
                    this.sportSpecificForm.get('phone_no')?.setValue('')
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
      if(this.sportSpecificForm.get('phone_no')?.value==''){
        this._alertService.swalPopError('Please Enter Your Mobile Number.')
      }else if(!this.sportSpecificForm.valid){
        this.sportSpecificForm.markAllAsTouched()
      }
    }
  }

  ngOnDestroy(){
    this.unsubscribe.complete()
  }


}
