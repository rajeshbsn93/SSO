import { Component, OnInit } from '@angular/core';
import { AppId, AppIdNumber } from '../models/app-id.model';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-menu-list',
  templateUrl: './menu-list.component.html',
  styleUrls: ['./menu-list.component.scss'],
})
export class MenuListComponent implements OnInit {
  encrAppIds = AppId;
  sessionId!: string;
  appIds!: string[];
  // activeTab: number = 1;
  sessionData: any;
  picUrl: any;
  loader: boolean = false;
  projects = [
    {
      name: 'NSRS',
      encryptedAppId: AppId.NSRS,
      appId: AppIdNumber.NSRS.toString(),
      icon: '/assets/images/THUMB_NSRS.svg',
    },
    {
      name: 'ACTC',
      encryptedAppId: AppId.ACTC,
      appId: AppIdNumber.ACTC.toString(),
      icon: '/assets/images/THUMB_ACTC.svg',
    },
    {
      name: 'RC Monitoring',
      encryptedAppId: AppId.RC_MONITORING,
      appId: AppIdNumber.RC_MONITORING.toString(),
      icon: '/assets/images/THUMB_RC.svg',
    },
    {
      name: 'Performance Assessment',
      encryptedAppId: AppId.NSRS_PA,
      appId: AppIdNumber.NSRS_PA.toString(),
      icon: '/assets/images/THUMB_PA.svg',
    },
    {
      name: 'Book Stadia',
      encryptedAppId: AppId.STADIA,
      appId: AppIdNumber.STADIA.toString(),
      icon: '/assets/images/THUMB_STADIA.svg',
    },
    {
      name: 'Athlete Management System',
      encryptedAppId: AppId.AMS,
      appId: AppIdNumber.AMS.toString(),
      icon: '/assets/images/THUMB_AMS.svg',
    },
    {
      name: 'AMS',
      encryptedAppId: AppId.AMS1,
      appId: AppIdNumber.AMS1.toString(),
      icon: '/assets/images/thumb_ams2.svg',
    },
    {
      name: 'TOPS',
      encryptedAppId: AppId.TOPS,
      appId: AppIdNumber.TOPS.toString(),
      icon: '/assets/images/THUMB_TOPS.svg',
    },
    {
      name: 'Digital Attendance',
      encryptedAppId: AppId.DIGITAL_ATTENDANCE,
      appId: AppIdNumber.DIGITAL_ATTENDANCE.toString(),
      icon: '/assets/images/THUMB_DA.svg',
    },
    {
      name: 'SPEED',
      encryptedAppId: AppId.SPEED,
      appId: AppIdNumber.SPEED.toString(),
      icon: '/assets/images/THUMB_SPEED.svg',
    },
    {
      name: 'ATIUM',
      encryptedAppId: AppId.ATIUM,
      appId: AppIdNumber.ATIUM.toString(),
      icon: '/assets/images/THUMB_ATIUM.png',
    },
    {
      name: 'KITD',
      encryptedAppId: AppId.NSRS_KITD,
      appId: AppIdNumber.NSRS_KITD.toString(),
      icon: '/assets/images/THUMB_NSRS_KITD.svg',
    },
    {
      name: 'AIW',
      encryptedAppId: AppId.AIW,
      appId: AppIdNumber.AIW.toString(),
      icon: '/assets/images/THUMB_AIW.svg',
    },
    {
      name: 'LMS',
      encryptedAppId: AppId.LMS,
      appId: AppIdNumber.LMS.toString(),
      icon: '/assets/images/THUMB_LMS.svg',
    },
    {
      name: 'FINANCE',
      encryptedAppId: AppId.FINANCE,
      appId: AppIdNumber.FINANCE.toString(),
      icon: '/assets/images/THUMB_FINANCE.svg',
    },
    {
      name: 'Direct Benefit Transfer',
      encryptedAppId: AppId.DBT,
      appId: AppIdNumber.DBT.toString(),
      icon: '/assets/images/THUMB_DBT.svg',
    },
    {
      name: 'Fit India',
      encryptedAppId: AppId.FIT_INDIA,
      appId: AppIdNumber.FIT_INDIA.toString(),
      icon: '/assets/images/FIT_INDIA.svg',
    },
    // {
    //   name: 'MY SAI',
    //   encryptedAppId: AppId.MY_SAI,
    //   appId: AppIdNumber.MY_SAI.toString(),
    //   icon: '/assets/images/THUMB_MYSAI.svg',
    // },

    {
      name: 'ACTC_Revamp',
      encryptedAppId: AppId.ACTC,
      appId: AppIdNumber.ACTC.toString(),
      icon: '/assets/images/THUMB_ACTC.svg',
    },
    {
      name: 'Tracker',
      encryptedAppId: AppId.DG_TRACKER,
      appId: AppIdNumber.DG_TRACKER.toString(),
      icon: '/assets/images/thumb_dgtracker.svg',
    },
  ];

  constructor(private authService: AuthenticationService) { }

  ngOnInit() {
    if (localStorage.getItem('sessiondata')) {
      this.sessionData = JSON.parse(localStorage.getItem('sessiondata')!);
      if (this.sessionData?.profileData?.profile_photo)
        this.picUrl =
          environment.fileUrl + this.sessionData.profileData.profile_photo;
    }
  }

  onTileClick(encryptedAppId: AppId) {
    window.open(
      `${encryptedAppId === AppId.NSRS
        ? environment.nsrsUrl
        : encryptedAppId === AppId.ACTC
          ? environment.actcUrl
          : encryptedAppId === AppId.ACTC_REVAMP
            ? environment.actcRevamp
            : encryptedAppId === AppId.RC_MONITORING
              ? environment.rcUrl
              : encryptedAppId === AppId.NSRS_PA
                ? environment.performanceAssessmentUrl
                : encryptedAppId === AppId.STADIA
                  ? environment.stadiaUrl
                  : encryptedAppId === AppId.AMS
                    ? environment.amsUrl
                    : encryptedAppId === AppId.TOPS
                      ? environment.topsUrl
                      : encryptedAppId === AppId.DIGITAL_ATTENDANCE
                        ? environment.nsrsDaUrl
                        : encryptedAppId === AppId.SPEED
                          ? environment.speedUrl
                          : encryptedAppId === AppId.ATIUM
                            ? environment.atiumUrl
                            : encryptedAppId === AppId.NSRS_KITD
                              ? environment.nsrsKitdUrl
                              : encryptedAppId === AppId.AIW
                                ? environment.aiwUrl
                                : encryptedAppId === AppId.LMS
                                  ? environment.lmsUrl
                                  : encryptedAppId === AppId.FINANCE
                                    ? environment.financeUrl
                                    : encryptedAppId === AppId.AMS1
                                      ? environment.ams1Url
                                      : encryptedAppId === AppId.DBT
                                        ? environment.dbtUrl
                                        : encryptedAppId === AppId.FIT_INDIA
                                          ? environment.fitIndiaUrl
                                          : encryptedAppId === AppId.DG_TRACKER
                                          ? environment.dgtrackerUrl
                                          : environment.nsrsUrl
      // : encryptedAppId === AppId.MY_SAI
      // ? environment.mySaiUrl
      // : environment.nsrsUrl
      }${encryptedAppId === AppId.AMS ? '?session=' : 'login/'}${this.sessionId
      }`,
      '_self'
    );
  }

  isAppIdExists(appId: string): boolean {
    return this.appIds.some((item) => item === appId);
  }

  logout() {
    const setLoader = (value: boolean) => {
      this.loader = value;
    };
    this.authService.logout(setLoader.bind(this));
  }
}
