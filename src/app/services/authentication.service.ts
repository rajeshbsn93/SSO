import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, first, map, of, tap, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

import { GenerateCaptchaService } from './generate-captcha.service';
import { AppId, AppIdNumber } from '../models/app-id.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MenuListComponent } from '../menu-list/menu-list.component';
import { AlertService } from './alert.service';

export const appIdArray: Array<AppId> = Object.values(AppId);

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  dashboardData: any;
  appId: string | null = null;
  private loggedOutSubject = new BehaviorSubject<boolean>(false);
  public loggedOut$ = this.loggedOutSubject.asObservable();
  constructor(
    private router: Router,
    private http: HttpClient,
    private alertService: AlertService,
    private generateCaptcha: GenerateCaptchaService,
    private modal: NgbModal
  ) { }

  login(username: any, password: any, loginType: any, loginid?:number|any) {
    let payload = {
      username: username,
      password: password,
      logintype: loginType,
      loginid:loginid,
      appID:
        this.appId === AppId.NSRS
          ? AppIdNumber.NSRS
          : this.appId === AppId.ACTC
            ? AppIdNumber.ACTC
            : this.appId === AppId.ACTC_REVAMP
              ? AppIdNumber.ACTC_REVAMP
              : this.appId === AppId.RC_MONITORING
                ? AppIdNumber.RC_MONITORING
                : this.appId === AppId.NSRS_PA
                  ? AppIdNumber.NSRS_PA
                  : this.appId === AppId.STADIA
                    ? AppIdNumber.STADIA
                    : this.appId === AppId.AMS
                      ? AppIdNumber.AMS
                      : this.appId === AppId.TOPS
                        ? AppIdNumber.TOPS
                        : this.appId === AppId.DIGITAL_ATTENDANCE
                          ? AppIdNumber.DIGITAL_ATTENDANCE
                          : this.appId === AppId.SPEED
                            ? AppIdNumber.SPEED
                            : this.appId === AppId.ATIUM
                              ? AppIdNumber.ATIUM
                              : this.appId === AppId.NSRS_KITD
                                ? AppIdNumber.NSRS_KITD
                                : this.appId === AppId.AIW
                                  ? AppIdNumber.AIW
                                  : this.appId === AppId.LMS
                                    ? AppIdNumber.LMS
                                    : this.appId === AppId.FINANCE
                                      ? AppIdNumber.FINANCE
                                      : this.appId === AppId.AMS1
                                        ? AppIdNumber.AMS1
                                        : this.appId === AppId.DBT
                                          ? AppIdNumber.DBT
                                          : this.appId === AppId.FIT_INDIA
                                            ? AppIdNumber.FIT_INDIA
                                            : this.appId == AppId.DG_TRACKER
                                            ? AppIdNumber.DG_TRACKER
                                            : AppIdNumber.NSRS,
      // : this.appId === AppId.MY_SAI
      // ? AppIdNumber.MY_SAI
      // : AppIdNumber.NSRS,
    };

    return this.http
      .post<any>(`${environment.apiURL}Login/Login`, payload)
      .pipe(
        map((data: any) => {
          return data;
        })
      );
  }

  MFALogin(username: any, password: any, loginType: any,roleId:any) {
    let payload = {
      roleId:+roleId,
      username: username,
      password: password,
      logintype: loginType,
      appID:
        this.appId === AppId.NSRS
          ? AppIdNumber.NSRS
          : this.appId === AppId.ACTC
            ? AppIdNumber.ACTC
            : this.appId === AppId.ACTC_REVAMP
              ? AppIdNumber.ACTC_REVAMP
              : this.appId === AppId.RC_MONITORING
                ? AppIdNumber.RC_MONITORING
                : this.appId === AppId.NSRS_PA
                  ? AppIdNumber.NSRS_PA
                  : this.appId === AppId.STADIA
                    ? AppIdNumber.STADIA
                    : this.appId === AppId.AMS
                      ? AppIdNumber.AMS
                      : this.appId === AppId.TOPS
                        ? AppIdNumber.TOPS
                        : this.appId === AppId.DIGITAL_ATTENDANCE
                          ? AppIdNumber.DIGITAL_ATTENDANCE
                          : this.appId === AppId.SPEED
                            ? AppIdNumber.SPEED
                            : this.appId === AppId.ATIUM
                              ? AppIdNumber.ATIUM
                              : this.appId === AppId.NSRS_KITD
                                ? AppIdNumber.NSRS_KITD
                                : this.appId === AppId.AIW
                                  ? AppIdNumber.AIW
                                  : this.appId === AppId.LMS
                                    ? AppIdNumber.LMS
                                    : this.appId === AppId.FINANCE
                                      ? AppIdNumber.FINANCE
                                      : this.appId === AppId.AMS1
                                        ? AppIdNumber.AMS1
                                        : this.appId === AppId.DBT
                                          ? AppIdNumber.DBT
                                          : this.appId === AppId.FIT_INDIA
                                            ? AppIdNumber.FIT_INDIA
                                            : this.appId == AppId.DG_TRACKER
                                            ? AppIdNumber.DG_TRACKER
                                            : AppIdNumber.NSRS,

    };

    return this.http
      .post<any>(`${environment.apiURL}Login/MFALogin`, payload)
      .pipe(
        map((data: any) => {
          return data;
        })
      );
  }


  MFAConfirmOtp(payload: any) {

    payload.appID =
      this.appId === AppId.NSRS
        ? AppIdNumber.NSRS
        : this.appId === AppId.ACTC
          ? AppIdNumber.ACTC
          : this.appId === AppId.ACTC_REVAMP
            ? AppIdNumber.ACTC_REVAMP
            : this.appId === AppId.RC_MONITORING
              ? AppIdNumber.RC_MONITORING
              : this.appId === AppId.NSRS_PA
                ? AppIdNumber.NSRS_PA
                : this.appId === AppId.STADIA
                  ? AppIdNumber.STADIA
                  : this.appId === AppId.AMS
                    ? AppIdNumber.AMS
                    : this.appId === AppId.TOPS
                      ? AppIdNumber.TOPS
                      : this.appId === AppId.DIGITAL_ATTENDANCE
                        ? AppIdNumber.DIGITAL_ATTENDANCE
                        : this.appId === AppId.SPEED
                          ? AppIdNumber.SPEED
                          : this.appId === AppId.ATIUM
                            ? AppIdNumber.ATIUM
                            : this.appId === AppId.NSRS_KITD
                              ? AppIdNumber.NSRS_KITD
                              : this.appId === AppId.AIW
                                ? AppIdNumber.AIW
                                : this.appId === AppId.LMS
                                  ? AppIdNumber.LMS
                                  : this.appId === AppId.FINANCE
                                    ? AppIdNumber.FINANCE
                                    : this.appId === AppId.AMS1
                                      ? AppIdNumber.AMS1
                                      : this.appId === AppId.DBT
                                        ? AppIdNumber.DBT
                                        : this.appId === AppId.FIT_INDIA
                                          ? AppIdNumber.FIT_INDIA
                                          : this.appId == AppId.DG_TRACKER
                                          ? AppIdNumber.DG_TRACKER
                                          : AppIdNumber.NSRS

    //  return this.http.post(
    //     `${environment.apiURL}Login/Login_Otp/MFAConfirmOtp?otpId=${paramData?.otpId}&otp=${paramData?.otp}&mobile=${paramData?.mobile}&appID=${paramData.appId}&userName=${paramData?.userName}&logintype=${paramData?.loginType}`
    //   );


     return this.http
      .post<any>(`${environment.apiURL}Login/Login_Otp/MFAConfirmOtp`, payload)
      .pipe(
        map((data: any) => {
          return data;
        })
      );
  }


  isLoggedIn() {
    //checking
    return localStorage.getItem('token');
  }

  getToken() {
    return localStorage.getItem('token');
  }

  getSessionId() {
    return localStorage.getItem('sessiondata')
      ? JSON.parse(localStorage.getItem('sessiondata')!)?.['sessionId']
      : 'null';
  }

  getUserData() {
    return localStorage.getItem('loginUserdata')
      ? JSON.parse(localStorage.getItem('loginUserdata')!)
      : null;
  }

  getAppIds() {
    return localStorage.getItem('sessiondata')
      ? JSON.parse(localStorage.getItem('sessiondata')!)?.['userData']?.[
      'allowedApps'
      ]
      : null;
  }

  isDashboardNull() {
    return !!JSON.parse(localStorage.getItem('sessiondata')!)?.['userData']?.[
      'dashboard'
    ];
  }

  logout(setLoader = (value: boolean): void => { }) {
    setLoader(true);
    if (this.getSessionId())
      this.http
        .post<boolean>(environment.apiURL + 'Login/Logout', {
          sessionId: this.getSessionId(),
        })
        .pipe(first())
        .subscribe({
          next: () => {
            localStorage.clear();
            this.generateCaptcha.captchaText = '';
            this.router.navigate(['/login']);
            setLoader(false);
            this.modal.dismissAll();
                this.loggedOutSubject.next(true);
            this.alertService.swalPopSuccessTimer('Logout Successful!');
          },
          error: () => {
            setLoader(false);
            this.alertService.swalPopError(
              'Something went wrong! Please try again.'
            );
          },
        });
  }

  forgotpassword(userId: string,roleId:number) {
    return this.http.get(
      `${environment.apiURL}Login/ForgotPassword?userId=${userId}&roleId=${roleId}`
    );
  }

  forgotPasswordConfirm(otpId: any, otp: any, mobileNo: any) {
    return this.http.get(
      `${environment.apiURL}Login/ForgotPassword/Confirm?otp=${otp}&otpId=${otpId}&mobileNo=${mobileNo}`
    );
  }

  forgotUserId(mobile: string) {
    return this.http.get(
      `${environment.apiURL}Login/ForgotUserID?mobileNo=${mobile}`
    );
  }

  forgotUserIdConfirm(otp: any, otpId: any, mobile: any) {
    let appId = 1;
    return this.http.get(
      `${environment.apiURL}Login/ForgotUserID/Confirm?otp=${otp}&otpId=${otpId}&mobileNo=${mobile}&appId=${appId}`
    );
  }

  forgotResetPass(userId: any, username: any, password: any) {
    return this.http.post(
      `${environment.apiURL}Login/ForgotPassword/ResetPassword`,
      { userId, username, password }
    );
  }

  phoneOtpVerify(otpid: any, otp: any, mobile: any,loginId:number) {
    let appID = 1;
    return this.http.get(
      `${environment.apiURL}Login/Login_Otp/ConfirmOtp?otpId=${otpid}&otp=${otp}&mobile=${mobile}&appID=${appID}&loginId=${loginId}`
    );
  }

  resendOtp(otpId: any, mobile: any, emailid?: any) {
    return this.http.get(
      `${environment.apiURL}Login/ResendOtp?oldOtpId=${otpId}&mobile=${mobile}&emailId=${emailid}`
    );
  }

  generateSessionData(roleId: any, userId: any) {
    return this.http.get(
      `${environment.apiURL}Login/GenerateSession?roleId=${roleId}&userId=${userId}`
    );
  }

  getDashboardMenu(roleid: any) {
    return this.http
      .get(`${environment.apiURL}Common/GetDashbordMenu?roleId=${roleid}`)
      .pipe(
        tap((res: any) => {
          this.dashboardData = res;
          localStorage.setItem(
            'userPermissions',
            JSON.stringify(res.map((item: any) => item.menu_component))
          );
        }),
        catchError(() => {
          console.error('Error caught in menu list');
          localStorage.removeItem('userPermissions');
          return throwError(() => new Error('Error caught in menu list'));
        })
      );
  }

  getsession(sessionId: string) {
    let params: any = { sessionId };
    if (this.appId) params.appId = this.appId;
    // return this.http.get(`${environment.apiURL}Login/GetSessionData`, {
    //   params,
    // }); changes by Rajesh
    return this.http.post(`${environment.apiURL}Login/GetSessionData`, params);
  }
  getUserDetail(userName:any){
    return this.http.get(environment.apiURL+'Login/GetUserDetail?userName='+userName)
  }

  openWindow(sessionId: string) {
    if (!this.appId) {
      const modalRef = this.modal.open(MenuListComponent, {
        size: 'xl',
        centered: true,
        backdrop: 'static',
        keyboard: false,
      });
      modalRef.componentInstance.sessionId = this.getSessionId();
      modalRef.componentInstance.appIds = this.getAppIds()?.split(',');
      return;
    }

    // if (!appIdArray.some((app) => app === this.appId) || this.isDashboardNull()) {
    //   const appName = this.appId === AppId.NSRS
    //     ? 'NSRS'
    //     : this.appId === AppId.ACTC
    //     ? 'ACTC'
    //     : this.appId === AppId.RC_MONITORING
    //     ? 'RC MONITORING'
    //     : this.appId === AppId.NSRS_PA
    //     ? 'PERFORMANCE ASSESSMENT'
    //     : this.appId === AppId.STADIA
    //     ? 'STADIA'
    //     : this.appId === AppId.AMS
    //     ? 'AMS'
    //     : this.appId === AppId.TOPS
    //     ? 'TOPS'
    //     : 'the';

    //   Swal.fire({
    //     title: 'ACCESS DENIED!',
    //     icon: 'error',
    //     text: `You do not have access to ${appName} app!`,
    //     confirmButtonText: 'Select Other App',
    //     allowOutsideClick: false,
    //     allowEscapeKey: false
    //   })
    //     .then((result: SweetAlertResult<any>) => {
    //       if (result.value) {
    //         const modalRef = this.modal.open(MenuListComponent, {size: 'xl', centered: true, backdrop: 'static', keyboard: false});
    //         modalRef.componentInstance.sessionId = this.getSessionId();
    //         modalRef.componentInstance.appIds = this.getAppIds()?.split(',');
    //       }

    //     })
    //     .catch(() => {});
    // }

    window.open(
      `${this.appId === AppId.NSRS
        ? environment.nsrsUrl
        : this.appId === AppId.ACTC
          ? environment.actcUrl
          : this.appId === AppId.ACTC_REVAMP
            ? environment.actcRevamp
            : this.appId === AppId.RC_MONITORING
              ? environment.rcUrl
              : this.appId === AppId.NSRS_PA
                ? environment.performanceAssessmentUrl
                : this.appId === AppId.STADIA
                  ? environment.stadiaUrl
                  : this.appId === AppId.AMS
                    ? environment.amsUrl
                    : this.appId === AppId.TOPS
                      ? environment.topsUrl
                      : this.appId === AppId.DIGITAL_ATTENDANCE
                        ? environment.nsrsDaUrl
                        : this.appId === AppId.SPEED
                          ? environment.speedUrl
                          : this.appId === AppId.ATIUM
                            ? environment.atiumUrl
                            : this.appId === AppId.NSRS_KITD
                              ? environment.nsrsKitdUrl
                              : this.appId === AppId.AIW
                                ? environment.aiwUrl
                                : this.appId === AppId.LMS
                                  ? environment.lmsUrl
                                  : this.appId === AppId.FINANCE
                                    ? environment.financeUrl
                                    : this.appId === AppId.AMS1
                                      ? environment.ams1Url
                                      : this.appId === AppId.DBT
                                        ? environment.dbtUrl
                                        : this.appId === AppId.FIT_INDIA
                                          ? environment.fitIndiaUrl
                                          : this.appId == AppId.DG_TRACKER
                                          ? environment.dgtrackerUrl
                                          : environment.nsrsUrl
      // : this.appId === AppId.MY_SAI
      // ? environment.mySaiUrl
      // : environment.nsrsUrl
      }${this.appId === AppId.AMS ? '?session=' : 'login/'}${sessionId}`,
      '_self'
    );
  }
}
