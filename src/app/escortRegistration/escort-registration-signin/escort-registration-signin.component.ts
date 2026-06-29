import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_LOCALE, MAT_DATE_FORMATS } from '@angular/material/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, Observable, Subject, first, forkJoin, map, switchMap, takeUntil } from 'rxjs';
import { ConfirmedValidatorNew } from 'src/app/forgot-password/confirmedValidator';
import { LoaderComponent } from 'src/app/loader/loader.component';
import { MaterialModule } from 'src/app/material.module';
import { AppId } from 'src/app/models/app-id.model';
import { AadhaarRegistrationService } from 'src/app/services/aadhaar-registration.service';
import { AlertService } from 'src/app/services/alert.service';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { EncryptionService } from 'src/app/services/encryption.service';
import { RegistrationService } from 'src/app/services/registration.service';
import { FORMAT } from 'src/app/technicalOfficial/technicalOfficial.component';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-escort-registration-signin',
  templateUrl: './escort-registration-signin.component.html',
  styleUrls: ['./escort-registration-signin.component.scss'],
  standalone:true,
  imports:[CommonModule, ReactiveFormsModule, MaterialModule, LoaderComponent],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE]},
    { provide: MAT_DATE_FORMATS, useValue: FORMAT },
    DatePipe
  ]
})
export class EscortRegistrationSigninComponent implements OnInit {

  generateNsrsIdForm!:FormGroup

  profilePicUrl:any
  loader:Boolean=false
  passwordhide:Boolean=true;
  confirmPasswordhide:Boolean=true;
  appId: AppId | null = null;

  SportScienceListData:any
  escortCategoryList:any
  SportScienceList$:Observable<any>  = new Observable()
  subject:Subject<any> = new Subject();
  unSubscribeSubject:Subject<any> = new Subject();
  minDate = new Date(1940,0,1);
  currentDate = new Date();
  trackShirtSize:any;

  passwordPattern:string = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*]).{8,}$";

  genderListData:any = [
    {name: 'Male', value: 'M'},
    {name: 'Female', value: 'F'}
  ];
  urlfieldData:any
  urlTypeData:any;
  mobileFieldDisabled:boolean = false
  emailFieldDisabled:boolean = false;
  gamesListData:any;
  state_UniListData:any
  hideProfileUpload:boolean = false;
  aadhaarToken:any

  constructor(private _formBuilder:FormBuilder,private _authenticationService:AuthenticationService,private route:ActivatedRoute,
    private _registrationService:RegistrationService,private _alertService:AlertService,
    private _encryptionService:EncryptionService, private _datePipe: DatePipe,private router:Router,
  private aadhaarRegistrationService:AadhaarRegistrationService) { }

  ngOnInit() {
    this.appId = this._authenticationService.appId as AppId;
    this.getSportScienceList();
    this.getTrackShirtSize();
    // this.getGamesList();

    this.generateNsrsIdForm=this._formBuilder.group({
      nameofSportScientist:['',[Validators.required]],
      sportScientistEmail:['',[Validators.required,Validators.email]],
      sportScientistPhoneNo:['',[Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")]],
      sportScientistGender:['',[Validators.required]],
      dob:['',[Validators.required]],      
      password:['',Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
      confirmPassword:['',Validators.compose([Validators.required,Validators.pattern(this.passwordPattern)])],
      sportScientistDiscipline:this.sportScientistDiscipline,
      img_path: [null, Validators.required],
      tshirt_size:['', Validators.required],
      // gametype_id:['',Validators.required],
      // part_state_uni:['',Validators.required],
      //entity:['',[Validators.required]],
      //category:['',[Validators.required]],
      // sportScientistType:['']
    },{
      validator:ConfirmedValidatorNew('password', 'confirmPassword')
    })
    this.aadhaarToken = this.route.snapshot.queryParamMap.get('code'); 
      if (!this.aadhaarToken) {
      this._alertService.swalPopWarning1('You are currently accessing an outdated registration page. You will now be redirected to the latest page.'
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
      this.urlfieldData = this._encryptionService.decryptionAES(this.route.snapshot.paramMap.get('fieldVal'));
      this.urlTypeData = this._encryptionService.decryptionAES(this.route.snapshot.paramMap.get('Type'));
      if(this.urlTypeData == 1){
        this.mobileFieldDisabled = true
        this.generateNsrsIdForm.controls['sportScientistPhoneNo'].setValue(this.urlfieldData)
      }else{
        this.generateNsrsIdForm.controls['sportScientistEmail'].setValue(this.urlfieldData)
        this.emailFieldDisabled = true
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
    if(mobileno != null || mobileno != ''){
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
  
      ['nameofSportScientist', 'dob', 'sportScientistGender', 'sportScientistPhoneNo'].forEach(control=>
        this.generateNsrsIdForm.get(control)?.disable()
      )
    }
  }

  getSportScienceList() {
    this.SportScienceList$ = this._registrationService.SportScienceList().pipe(takeUntil(this.subject),map(res=>{
      this.SportScienceListData=res
      this.escortCategoryList=this.SportScienceListData.filter((a:any)=>{
        if(
          a.name.toLowerCase().includes('escort') || 
          a.name.toLowerCase().includes('guide runner') || 
          a.name.toLowerCase().includes('ramp operator') ||
          a.name.toLowerCase().includes('loader') ||
          a.name.toLowerCase().includes('interpreter')
        ){
          return a
        }
      })

      this.generateNsrsIdForm.get('sportScientistDiscipline')?.setValue(this.escortCategoryList[0].id)
      
      // console.log(this.escortCategoryList)
    //  this.SportScienceListData = res.filter((a:any)=>{
    //   console.log(a)
    //  });
     return true
   }))
   
   }
   getTrackShirtSize(){
    this.loader=true
    this._registrationService.trackShirtSize().pipe(takeUntil(this.subject)).subscribe({
      next:(res:any)=>{
        this.loader=false
        this.trackShirtSize=res
      },
      error:()=>{
        this.loader=false
      }
    })
  }
 
   sportScientistDiscipline = new FormControl('',[Validators.required]);
   
   get f(){
     return this.generateNsrsIdForm.controls;
   }


  profilePicFileUpload(files:any){
    if(!files.length) return
    if(['jpg', 'jpeg', 'png'].includes(this._registrationService.verifyDocumentFileExtension(files[0]))){
      if(files[0].size < 2097152){
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);
        formData.append("path", `Profile/Others`);
        formData.append("uploadType","1");
        let imageUploadUrl:string
        this.loader=true
        this._registrationService.uploadFile(formData).pipe(first()).subscribe({
          next:(response:any)=>{
            this.loader=false
            if (response.isUploaded) {
              this._alertService.swalPopSuccess('File Uploaded');
              imageUploadUrl = response.filedataList[0].filePath;
              this.generateNsrsIdForm.get('img_path')?.setValue(imageUploadUrl)
              this.profilePicUrl= environment.fileUrl + imageUploadUrl;
            } else {
              this.profilePicUrl=''
              this._alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error:()=>{
            this.loader=false
          }
        })
      }else{
        this._alertService.swalPopError('File Size must be less than 2mb.')
      }
    }else{
      this._alertService.swalPopError('File Format Not Supported.')
    }
  }

  generateNsrsId(){
    let name = this.generateNsrsIdForm.get('nameofSportScientist')?.getRawValue();
    let email = this.generateNsrsIdForm.value.sportScientistEmail;
    let mobile = this.generateNsrsIdForm.get('sportScientistPhoneNo')?.getRawValue();
    let stateId = this.generateNsrsIdForm.get('sportScientistGender')?.getRawValue();
    let dob = this.generateNsrsIdForm.get('dob')?.getRawValue();
    let password = this.generateNsrsIdForm.value.password;
    let sportId = this.generateNsrsIdForm.getRawValue().sportScientistDiscipline;
    let tshirt_size = this.generateNsrsIdForm.value.tshirt_size;
    // let st_uni_id = Number(this.generateNsrsIdForm.get('part_state_uni')?.value);
    // let gametype_id = Number(this.generateNsrsIdForm.get('gametype_id')?.value);
    let st_uni_id = 0;
    let gametype_id = 0;
    if(this.generateNsrsIdForm.valid){
      this.loader = true;
      forkJoin([
        this._registrationService.isAlreadyRegistered(this.generateNsrsIdForm.controls['sportScientistEmail']?.value, '2'),
        this._registrationService.isAlreadyRegistered(this.generateNsrsIdForm.controls['sportScientistPhoneNo']?.getRawValue(), '1')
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

          return this._registrationService.SportScientistRegistration(
            this.generateNsrsIdForm.value.img_path,
            name,email,mobile,stateId,
            this._datePipe.transform(dob, 'yyyy-MM-dd')!,
            this._encryptionService.encryptionAES(password),sportId,
            tshirt_size,
            st_uni_id,
            gametype_id,
            this.aadhaarToken
          );
        })
      ).subscribe({
        next:(res: any)=>{
          this.loader = false
          if(res){
            Swal.fire({
              confirmButtonText:'Click here to continue',
              customClass:{
                container: 'swal2-htmlcontainer-sportScientistsignin',
                htmlContainer: 'htmlcontainer-sportScientistsignin',
                popup: 'swal2-show-sportScientistsignin',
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
              <td>${email}</td>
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
                    this._authenticationService.login(
                    res,this._encryptionService.encryptionAES(Date.now()+'\''+password),'username'
                    ).subscribe({
                      next:data=>{
                      this.loader = false
                      if(data.length == 1 && data[0].isPasswordValidated == false){
                        this._alertService.swalPopErrorTimer("You have entered wrong Password")
                        setInterval(()=>{
                          window.location.reload();
                        },1500)
                      }else if(data.length == 0){
                        this._alertService.swalPopErrorTimer("You have entered wrong Username")
                        setInterval(()=>{
                          window.location.reload();
                        },1500)
                      }else if(data.length == 1 && data[0].isPasswordValidated == true) {
                        localStorage.clear()
                        localStorage.setItem('token', JSON.stringify(data[0].token));
                        localStorage.setItem('loginUserdata', JSON.stringify(data));
                        this.loader = true
                        this._authenticationService.generateSessionData(data[0].role_id,data[0].user_id).subscribe({
                          next:(res:any)=>{
                            this.loader = false
                            localStorage.setItem('sessiondata', JSON.stringify(res));
                            // this.router.navigate(['/sdo-dashboard'])
                            this._authenticationService.openWindow(res.sessionId);
                          },
                          error:()=>{
                              this.loader = false
                              console.error('error caught in generateSessionData')
                              this._alertService.swalPopError('Something went wrong! Please try again.');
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
                      this._alertService.swalPopError('Something went wrong! Please try again.');
                      console.error('error caught in Login');
                    }
                  })

                //this.router.navigate(['/sportScientist-dashboard'])
              }        
            })
          }else{
            this._alertService.swalPopError('Something Went Wrong.Please contact to Adminstration.')
          }
        },
        error:()=>{
          this.loader = false
          console.error('error caught in getting SportScientistRegisteration');
          this._alertService.swalPopError('Something went wrong! Please try again.');
        }
      })      
    }else{
      this.generateNsrsIdForm.markAllAsTouched()
    }
  }

  getGamesList(){
    this.loader = true;
    this._registrationService.gamesList().pipe(first()).subscribe({
      next:(res)=>{
        this.loader = false
        this.gamesListData = res;
      },
      error:(err)=>{
        this.loader = false;
        console.error(err)
      }      
    })
  }
  //on change of games city drop should automatically selected
  gamesChange(games:any){
    this.generateNsrsIdForm.get('part_state_uni')?.reset('');
    if(games!==''){
      let gameData = this.gamesListData.filter((data:any)=>{
        if(data.id==games) return data
      })
      // console.log(gameData)
      this.get_St_UniList(gameData[0].gameType)
    }else{
      this.state_UniListData = []
    }    
  }

  get_St_UniList(gameType:number){
    this.state_UniListData = []
    this.loader = true;
    this._registrationService.state_UniList(gameType).subscribe({
      next:(res:any)=>{
        this.loader = false;
        // console.log(res)
        this.state_UniListData = res;
      },
      error:(err)=>{
        this.loader = false;
        console.error(err)
      }
    })
  }

  ngOnDestroy(){
    this.subject.unsubscribe()
  }
  

}
