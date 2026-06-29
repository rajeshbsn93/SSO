import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { RegistrationService } from '../services/registration.service';
import { EMPTY, Subject, pipe, switchMap, takeUntil } from 'rxjs';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../material.module';
import { AlertService } from '../services/alert.service';
import { environment } from 'src/environments/environment';
import { LoaderComponent } from '../loader/loader.component';
import { EncryptionService } from '../services/encryption.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { ActivatedRoute, Router } from '@angular/router';
import { OtpVerificationComponent } from '../otpVerification/otpVerification.component';
import { AadhaarRegistrationService } from '../services/aadhaar-registration.service';

@Component({
  selector: 'app-competition-registration',
  templateUrl: './competition-registration.component.html',
  styleUrls: ['./competition-registration.component.scss'],
  // standalone:true,
  // imports:[CommonModule,ReactiveFormsModule,MaterialModule,LoaderComponent,MatDialogModule]
})
export class CompetitionRegistrationComponent implements OnInit {

  sportMasterList:any
  hide:boolean=true
  hide1:boolean=true
  competitionForm!:FormGroup
  profilePicUrl!:any
  mainLoader:boolean=false
  passwordPattern:string='^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-_]).{8,}$'

  @ViewChild('fileInput') profilePicUploaded!: ElementRef<HTMLInputElement>;
  
  unsubscribe: Subject<any> = new Subject();
  aadhaarToken:any;
  hideProfileUpload:boolean = false
  constructor(private _fb:FormBuilder,private _registrationService:RegistrationService,
    private _alertService:AlertService,private _encryptionService:EncryptionService,private _router:Router,
    private _dialog:MatDialog,
    private route:ActivatedRoute,
    private aadhaarRegistrationService:AadhaarRegistrationService
  ) { }

  ngOnInit() {
    this.createCompetitionForm()
    this.getSportMasterList();
    this.aadhaarToken = this.route.snapshot.queryParamMap.get('code'); 
    // console.log(this.route.snapshot.routeConfig?.path)
      if (!this.aadhaarToken) {
      this._alertService.swalPopWarning1('You are currently accessing an outdated registration page. You will now be redirected to the latest page.'
      ).then((result: any) => {
        if (result.isConfirmed) {
          this.competitionForm.disable();
          this._router.navigate(['/registration']);
        }
      });
      return;
    }
    if(this.aadhaarToken){
      this.registrationWithAadhaar(this.aadhaarToken)
    }
  }

  createCompetitionForm(){
    this.competitionForm=this._fb.group({
      name: ['',Validators.required],
      sport_id: ['',Validators.required],
      mobile: ['',Validators.compose([Validators.required, Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")])],
      email: ['',Validators.compose([Validators.required,Validators.email])],
      city_name: ['',Validators.required],
      gender: ['',Validators.required],
      comm_address: ['',Validators.required],
      user_name: ['',Validators.required],
      password: ['',Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
      confirmPass:['',Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
      img_path: [''],
    },
    )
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
      this.competitionForm.patchValue({
        name: aadharName,
        // date_of_birth: formattedDob,
        gender: aadharGender,
        img_path:aadharImage
      });    
  
      ['name', 'gender'].forEach(control=>
        this.competitionForm.get(control)?.disable()
      );
    }else{
      this.competitionForm.patchValue({
        name: aadharName,
        // date_of_birth: formattedDob,
        gender: aadharGender,
        img_path:aadharImage,
        mobile:mobileno
      });    
  
      ['name', 'gender', 'mobile'].forEach(control=>
        this.competitionForm.get(control)?.disable()
      );
    }
  }

  getSportMasterList(){
    this.mainLoader=true
    this._registrationService.SportList().pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.sportMasterList=res
        this.mainLoader=false
      },error:()=>{
        this.mainLoader=false
      }
    })
  }

  uploadFile(files:any){
    if(!files.length) return
    if(['jpg', 'jpeg', 'png'].includes(this.verifyDocumentFileExtension(files[0]))){
      if(files[0].size < 2097152){
        this.mainLoader=true
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", `Profile/Others`);
        formData.append("uploadType","1");
        let imageUploadUrl:string
        this._registrationService.uploadFile(formData).pipe(takeUntil(this.unsubscribe)).subscribe({
          next:(response:any)=>{
            this.mainLoader=false
            if (response.isUploaded) {
              imageUploadUrl = response.filedataList[0].filePath;
              this.competitionForm.get('img_path')?.setValue(imageUploadUrl)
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
        this._alertService.swalPopWarning('File Size must be less than 2mb.')
      }
      
    }else{
      this._alertService.swalPopError("File Format Not Supported.")
    }
  }

  checkValidCredential(data:any,type:string){
    console.log(data)
    if(type=='1'){
      if(data.length!=10) return 
    }else if(type=='2'){
      if(!this.competitionForm.get('email')?.valid) return
    }
    this.mainLoader=true
    this._registrationService.isAlreadyRegistered(data,type).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{
        this.mainLoader=false
        if(!res){

        }else{
          if(type=='1'){
            this._alertService.swalPopError('Mobile Number Already Exist.')
            this.competitionForm.get('mobile')?.setValue('')
          }else if(type=='2')  {
            this._alertService.swalPopError('Email Already Exist.')
            this.competitionForm.get('email')?.setValue('')
          }
        }
      },error:()=>{
        this.mainLoader=false
      }
    })
  }

  checkUserName(data:any,type:string){
    if(data.length==0){
      return
    }
    this.mainLoader=true
    this._registrationService.isAlreadyRegistered(data,type).pipe(takeUntil(this.unsubscribe)).subscribe({
      next:(res:any)=>{ 
        this.mainLoader=false
        console.log(res)
        if(res){
          this.competitionForm.get('user_name')?.setValue('')
          this._alertService.swalPopError('UserName Already Exits')
        }else{
          // this._alertService.swalPopSuccess('UserName Verified')
        }
      },
      error:()=>{
        this.mainLoader=false
      }
    })
  }

  verifyDocumentFileExtension(file:any){
    var fileIndex = file.name.lastIndexOf(".") + 1;
    var fileExtension = file.name.substr(fileIndex, file.name.length).toLowerCase();
    return fileExtension;
  }

  saveBtn(){
    if(!this.competitionForm.valid){
      this._alertService.swalPopWarning('Please fill all required field!')
      this.competitionForm.markAllAsTouched()
      return
    }    

    if(this.competitionForm.get('password')?.value!=this.competitionForm.get('confirmPass')?.value){
      this._alertService.swalPopError('Password and Confirm Password MisMatch.')
    }

    if(this.competitionForm.get('img_path')?.value==''){
      this._alertService.swalPopError("Please Upload Profile Pic")
      return
    }
    if(this.competitionForm.get('mobile')?.getRawValue()!=''){
      let type='1'
      let data=this.competitionForm.get('mobile')?.getRawValue()
      this.mainLoader=true
      // this._registrationService.generateRegistrationOtp(this._encryptionService.encryptionAES(data),type).pipe(takeUntil(this.unsubscribe)).subscribe({
      this._registrationService.generateRegistrationOtp(data,type).pipe(takeUntil(this.unsubscribe)).subscribe({
        next:(res:any)=>{
          this.mainLoader=false
          console.log(res)
          if(res>0){
            if(type=='1'){
              const dialogRef = this._dialog.open(OtpVerificationComponent,{
                // width:'5000px',
                width:'500px',
                //here data is our mobile or email , type is 1 if mobile and 2 if email , res is the otpid 
                data:{data,type,res},
                autoFocus: false,
                // panelClass:'commonDialogBox',
                disableClose: true 
              });
              dialogRef.afterClosed().subscribe({
                next:(res:any)=>{
                  console.log(res)
                  if(res==undefined){
                    if(type=='1') this.competitionForm.get('mobile')?.disable()
                    // if(type=='2') this.competitionForm.get('email')?.disable()
                    // this._alertService.swalPopSuccess("Verified Successfully!")
                    let password=(this._encryptionService.encryptionAES(this.competitionForm.get('password')?.value))
                    // this.competitionForm.get('confirmPass')?.setValue(this._encryptionService.encryptionAES(this.competitionForm.get('confirmPass')?.value))
                    if(this.competitionForm.valid){
                      this.mainLoader=true
                      this._registrationService.competitionManagerRegistration(
                        this.competitionForm.get('name')?.getRawValue(),
                        this.competitionForm.get('sport_id')?.value,
                        this.competitionForm.get('mobile')?.getRawValue(),
                        this.competitionForm.get('email')?.value,
                        this.competitionForm.get('city_name')?.value,
                        this.competitionForm.get('gender')?.getRawValue(),
                        this.competitionForm.get('comm_address')?.value,
                        this.competitionForm.get('user_name')?.value,
                        password,
                        this.competitionForm.get('img_path')?.value,
                        0,
                        0,
                        this.aadhaarToken
                        ).pipe(takeUntil(this.unsubscribe)).subscribe({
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
                              html:'<h3 class="mb-0">Competition Manager Registered Successfully.</h3>'  +
                              `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
                              `<p class="mb-0">
                              <table>
                              <tr>
                              <td><strong>Name : </strong></td>
                              <td>${this.competitionForm.get('name')?.getRawValue()}</td>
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
                          }
                        },
                        error:()=>{
                          this.mainLoader=false
                        }
                      })
                    }
                  }else{
                    if(type=='1'){
                      this.competitionForm.get('mobile')?.setValue('')
                      this._alertService.swalPopError('Mobile Not Verified.')
                    }else if(type=='2'){
                      this.competitionForm.get('email')?.setValue('')
                      
                      this._alertService.swalPopError('Email Not Verified.')
                    }
                  }
                }
              })
            }
          }else{
            this._alertService.swalPopError('Invalid Credential!')
          }
        },
        error:()=>{
          this._alertService.swalPopError("Something Went Wrong!")
          this.mainLoader=false
        }
      })

    }else if(this.competitionForm.get('mobile')?.getRawValue()==''){
      this._alertService.swalPopError("Please Enter your Mobile Number.")
      
    }
    
   
    
  }
 

  ngOnDestroy(){
    this.unsubscribe.complete()
  }

}
