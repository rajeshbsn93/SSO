import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RegistrationService } from '../services/registration.service';
import { AlertService } from '../services/alert.service';
import { Subject, forkJoin, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';
import { MatDialog } from '@angular/material/dialog';
import { OtpVerificationComponent } from '../otpVerification/otpVerification.component';
import { ProtocolService } from '../services/protocol.service';
import Swal from 'sweetalert2';
import { ActivatedRoute } from '@angular/router';
@Component({
  selector: 'app-protocolRegistration',
  templateUrl: './protocolRegistration.component.html',
  styleUrls: ['./protocolRegistration.component.scss']
})
export class ProtocolRegistrationComponent implements OnInit {
  protocolForm!: FormGroup
  profilePicUrl!: string
  timeArray: Array<any> = []
  mainLoader: boolean = false
  pantSizeList: Array<any> = []
  shirtSizelist: Array<any> = []
  unsubscribe: Subject<any> = new Subject();
  basePath: string = environment.fileUrl
  validateObject: any;
  entityList: Array<any> = []
  isEntityDisabled: boolean = false
  constructor(private _fb: FormBuilder, private registrationService: RegistrationService,
    private alertService: AlertService, private _dialog: MatDialog,
    private protocolService: ProtocolService, private route: ActivatedRoute ) { }

  ngOnInit() {

    this.getForm()
    this.getTimeArray()

    this.getEntity()


    // this.protocolForm.patchValue({
    //   imgPath: "",
    //   staff: "1",
    //   full_name: "Zxcsd sdfsf",
    //   preferedName: "Sdfds ",
    //   dob: "2023-10-02T18:30:00.000Z",
    //   designation: "Dsfds",
    //   gender: "M",
    //   fatherName: "ZXCzc xcdsf",
    //   motherName: "Sdfsdfdsf",
    //   spouseName: "Sdfdsfdsf",
    //   email: "sffd@yopmail.com",
    //   mobile: "7888888888",
    //   address: "dsfdsfdsf dsffdsf",
    //   int_email: "ddd@yopmail.com",
    //   int_mobile: "7444444444",
    //   int_address: "zdfds",
    //   resp_organization: "Dsfdsdsf",
    //   org_img: "documents/Others\\008f2825-2a76-4365-b28f-c683463c557a.jpg",
    //   tShirt_required: 0,
    //   tShirt_size: "",
    //   tTracksuit_required: 0,
    //   tTracksuit_size: "",
    //   arrivaldate: "2023-10-18T18:30:00.000Z",
    //   flight_number: "fdsfw3432535",
    //   arrival_time: "5:30",
    //   depparture_time: "7:30",
    //   depparture_flight_number: "dfsfew4r543545",
    //   depparture_date: "2023-10-23T18:30:00.000Z",
    //   accommodation: 0,
    //   transport: 0
    // })


  }



  getForm() {
    this.protocolForm = this._fb.group({
      imgPath: ['', Validators.required],   //+++++++++++
      staff: ['', Validators.required], // +++++++++
      full_name: ['', Validators.required], // +++++++++++++
      // preferedName: ['', Validators.required],
      dob: ['', Validators.required],
      designation: ['', Validators.required], //+++++++++
      gender: ['', Validators.required],   // ++++++++++
      // fatherName: ['', Validators.required],
      // motherName: ['', Validators.required],
      // spouseName: [''],
      entity_type: ['', Validators.required],  //++++++

      //Contact information
      email: ['', Validators.compose([Validators.required, Validators.email])],  // ++++++++++
      mobile: ['', Validators.required],   // ++++++++++++
      orgName: ['', Validators.required],  // +++++++++
      // address: ['', Validators.required],

      // //organization Information
      // int_email: ['', Validators.email],
      // int_mobile: [''],
      // int_address: [''],
      // resp_organization: [''],
      // org_img: ['', Validators.required],


      // //T-Shirt
      // tShirt_required: ['', Validators.required],
      // tShirt_size: [''],
      // tTracksuit_required: ['', Validators.required],
      // tTracksuit_size: [''],

      // //Travel Details
      // arrivaldate: [''],
      // flight_number: [''],
      // arrival_time: [''],
      // depparture_time: [''],
      // depparture_flight_number: [''],
      // depparture_date: [''],
      // accommodation: [''],
      // transport: [''],
      // termsAndConditions: [false]
    })
  }



  getFormValue(field: string) {
    return this.protocolForm.get(field)?.value
  }

  getTimeArray() {
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 2; j++) {
        this.timeArray.push(`${i}:${j === 0 ? `00` : 30 * j}`);
      }
    }
  }





  getEntity() {
    this.mainLoader = true;
    this.registrationService.getEntity().subscribe((res: any) => {
      if (res?.length > 0) {
        this.mainLoader = false;
        this.entityList = res;
        this.route.queryParams.subscribe((params: any) => {
          if (params?.entity && (+params?.entity > 0 &&  +params?.entity < this.entityList.length )  ) {
            this.protocolForm.patchValue({
              entity_type: parseInt(params?.entity)
            })
            this.isEntityDisabled = true
          }
          else {
            this.protocolForm.patchValue({
              entity_type: ''
            })
            this.isEntityDisabled = false
          }
        });
      } else {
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

  getSizeList(key: string) {

    if (key == 'tShirt_required' && this.getFormValue(key) == '1') {
      this.getshirtSize()
      this.protocolForm.controls['tShirt_size'].setValidators([Validators.required]);
      this.protocolForm.controls['tShirt_size'].updateValueAndValidity();
    }

    if (key == 'tShirt_required' && this.getFormValue(key) == '0') {
      this.protocolForm.patchValue({
        tShirt_size: "",
      })
      this.protocolForm.controls['tShirt_size'].setValidators(null);
      this.protocolForm.controls['tShirt_size'].updateValueAndValidity();
    }

    if (key == 'tTracksuit_required' && this.getFormValue(key) == '1') {
      this.getPantSize()
      this.protocolForm.controls['tTracksuit_size'].setValidators([Validators.required]);
      this.protocolForm.controls['tTracksuit_size'].updateValueAndValidity();
    }
    if (key == 'tTracksuit_required' && this.getFormValue(key) == '0') {
      this.protocolForm.patchValue({
        tTracksuit_size: ""
      })
      this.protocolForm.controls['tTracksuit_size'].setValidators(null);
      this.protocolForm.controls['tTracksuit_size'].updateValueAndValidity();
    }

  }


  uploadDocument(files: any, type: any) {
    if (!files.length) return
    if (['jpg', 'jpeg', 'png'].includes(this.verifyDocumentFileExtension(files[0]))) {
      let imageSize = type == 'profile' ? 2000000 : 5000000
      console.log(imageSize + '-----------' + files[0].size)
      if (files[0].size <= imageSize) {
        const formData = new FormData();
        formData.append("file", files[0], files[0].name);

        formData.append("path", type == 'profile' ? `Profile/Others` : `documents/Others`);

        formData.append("uploadType", "1");
        let imageUploadUrl: string
        this.mainLoader = true
        this.registrationService.uploadFile(formData).pipe(takeUntil(this.unsubscribe)).subscribe({
          next: (response: any) => {
            this.mainLoader = false
            if (response.isUploaded) {
              this.alertService.swalPopSuccess('File Uploaded');
              if (type == 'profile') {
                imageUploadUrl = response.filedataList[0].filePath;
                this.protocolForm.get('imgPath')?.setValue(imageUploadUrl)
                this.profilePicUrl = environment.fileUrl + imageUploadUrl
              }
              else {
                imageUploadUrl = response.filedataList[0].filePath;
                this.protocolForm.get('org_img')?.setValue(imageUploadUrl)
              }

              // this.profilePicUrl=environment.fileUrl+imageUploadUrl;
            } else {
              // this.profilePicUrl=''
              this.alertService.swalPopError(response.errorMsg || 'Upload Failed! Please Try Again.');
            }
          },
          error: () => {
            this.mainLoader = false
          }
        })
      } else {
        this.alertService.swalPopError(type == 'profile' ? 'File Size is greater than  2mb.' : 'File Size is greater than  5mb.')

      }
    } else {
      this.alertService.swalPopError('File Format Not Supported.')
    }
  }


  verifyDocumentFileExtension(file: any) {
    var fileIndex = file.name.lastIndexOf(".") + 1;
    var fileExtension = file.name.substr(fileIndex, file.name.length).toLowerCase();
    return fileExtension;
  }

  verifyMobileEmail() {

    if (!this.protocolForm.valid) {
      this.protocolForm.markAllAsTouched()
      this.alertService.swalPopError("Please Fill Required Fields!!")
      this.mainLoader = false
      return
    } else if (this.protocolForm.get('org_img')?.value == '') {
      this.alertService.swalPopError("Please Upload Document.")
      this.mainLoader = false
      return
    }
    else {
      // this.getVerification() // Simply submit remove verify OTP
      this.registerUser()
    }

  }

  getVerification(): any {

    this.mainLoader = true

    this.openOTPDialog()
    // return forkJoin(
    //   // as of RxJS 6.5+ we can use a dictionary of sources
    //   {
    //     mobile: this.registrationService.isAlreadyRegistered(this.getFormValue('mobile'), '1'),
    //   }
    // )
    //   // { google: object, microsoft: object, users: array }
    //   .subscribe({
    //     next: value => this.validateObject = value,
    //     complete: () => {
    //       if (this.validateObject?.mobile) {
    //         this.alertService.swalPopWarning('Mobile number already registered!!')
    //         this.mainLoader = false
    //       }
    //       else {
    //         this.openOTPDialog()

    //       }

    //     },
    //     error: () =>{
    //       this.alertService.swalPopWarning('Something went wrong!!')
    //       this.mainLoader = false
    //     },
    //   })
  }

  openOTPDialog() {
    this.mainLoader = true
    this.registrationService.generateRegistrationOtp(this.getFormValue('mobile'), '1').pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res: any) => {
        this.mainLoader = false
        var data = this.getFormValue('mobile')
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


  registerUser() {
    let payLoads = {
      protocol_profile_path: this.getFormValue('imgPath'), // +++++++++
      //Missing item
      staff: this.getFormValue('staff'),  // +++++++++
      first_name: this.getFormValue('full_name'),  // +++++++++
      // preferred_name: this.getFormValue('preferedName'),
      date_of_birth: this.getFormValue('dob'),  // +++++++++
      designation: this.getFormValue('designation'),  // +++++++++
      gender: this.getFormValue('gender'),  // +++++++++
      // father_name: this.getFormValue('fatherName'),  
      // mother_name: this.getFormValue('motherName'),
      // spouse_name: this.getFormValue('spouseName'),
      email_id: this.getFormValue('email'),  // +++++++++
      mobile_number: this.getFormValue('mobile'),  // +++++++++
      // comm_address: this.getFormValue('address'),
      // organisation_email_id: this.getFormValue('int_email'),
      // organisation_phone_no: this.getFormValue('int_mobile'),
      // organisation_address: this.getFormValue('int_address'),
      // responsible_organisation: this.getFormValue('resp_organization'),
      // upload_doc_path: this.getFormValue('org_img'),
      // is_tshirt: parseInt(this.getFormValue('tShirt_required')),
      // tshirt_size: this.getFormValue('tShirt_size'),
      // is_track_suit: parseInt(this.getFormValue('tTracksuit_required')),
      // track_suit_size: this.getFormValue('tTracksuit_size'),
      // arrival_date: this.getFormValue('arrivaldate'),
      // arrival_flight_number: this.getFormValue('flight_number'),
      // arrival_time: this.getFormValue('arrival_time'),
      // departure_date: this.getFormValue('depparture_time'),
      // departure_fight_number: this.getFormValue('depparture_flight_number'),
      // departure_time: this.getFormValue('depparture_date'),
      // is_accomodation_required: parseInt(this.getFormValue('accommodation')),
      // is_transport_required: parseInt(this.getFormValue('transport')),
      entityid: parseInt(this.getFormValue('entity_type')),  // +++++++++
      resp_organization: this.getFormValue('orgName'),  // +++++++++
    }


    this.protocolService.registerProtocol(payLoads).subscribe((res: any) => {
      if (res?.code == 200) {
        this.isEntityDisabled = false;
        Swal.fire({
          // confirmButtonText:'Click here to continue',
          confirmButtonText: 'CLOSE',
          customClass: {
            container: 'swal2-htmlcontainer-volunteer',
            htmlContainer: 'htmlcontainer-volunteer',
            popup: 'swal2-show-volunteer',
            confirmButton: 'btn btn-primary btn-blue btn-custom'
          },
          html: '<h3 class="mb-0">Protocol Dignitaries Registered Successfully.</h3>' +
            `<p class="mb-2 text-center">Notification has been sent to your registered email ID and Mobile Number.</p>` +
            `<p class="mb-0">
          <table>
          <tr>
          <td><strong>Name : </strong></td>
          <td>${this.protocolForm.get('full_name')?.value}</td>
          </tr>
          <tr>
          <td><strong>Protocol ID (Identification Number):</strong></td>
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

  resetForm() {
    this.protocolForm.reset()
    this.route.queryParams.subscribe((params: any) => {
      if (params?.entity && (+params?.entity > 0 &&  +params?.entity < this.entityList.length )  ) {
        this.protocolForm.patchValue({
          entity_type: parseInt(params?.entity)
        })
        this.isEntityDisabled = true
      }
      else {
        this.protocolForm.patchValue({
          entity_type: ''
        })
        this.isEntityDisabled = false
      }
    });
    this.profilePicUrl = ''
    this.protocolForm.patchValue({
      imgPath: "",
      staff: "",
      gender: "",
      tShirt_required: "",
      tShirt_size: "",
      tTracksuit_required: "",
      tTracksuit_size: "",
      arrival_time: "",
      depparture_time: "",
      accommodation: "",
      transport: ""
    })

  }

}
