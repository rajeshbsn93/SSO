import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './login/login.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RegisterComponent } from './register/register.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './auth-interceptor';
import {
  CommonModule,
  HashLocationStrategy,
  LocationStrategy,
} from '@angular/common';
import { AcademySignupComponent } from './academy-registration/academy-signup/academy-signup.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { ForgotUseridComponent } from './forgot-userid/forgot-userid.component';
import { LoaderComponent } from './loader/loader.component';
import { AthleteSignupComponent } from './athlete-registration/athlete-signup/athlete-signup.component';
import { MatIconModule } from '@angular/material/icon';
import { CoachSignupComponent } from './coach-registration/coach-signup/coach-signup.component';
import { SportScientistSignupComponent } from './sport-scientist-registration/sport-scientist-signup/sport-scientist-signup.component';
import { MenuListComponent } from './menu-list/menu-list.component';
import { MatButtonModule } from '@angular/material/button';
import { CompetitionRegistrationComponent } from './competition-registration/competition-registration.component';
import { TechnicalOfficialComponent } from './technicalOfficial/technicalOfficial.component';
import { VolunteerRegistrationComponent } from './volunteerRegistration/volunteerRegistration.component';
import { OtpVerificationComponent } from './otpVerification/otpVerification.component';
import { OnlyalphabetsDirective } from './directives/onlyalphabets.directive';
import { ManagerRegistraionsComponent } from './manager-registraions/manager-registraions.component';
import { MaterialModule } from './material.module';
import { MatDialogModule } from '@angular/material/dialog';
import { OnlyNumericDirective } from './directives/only-numeric.directive';
import { MobileNumberDirective } from './directives/mobile-number.directive';
import { EmailDirective } from './directives/email.directive';
import { AlphanumericSpecialDirective } from './directives/alphanumeric-special.directive';
import { AccredtionRegistrationComponent } from './accredtion-registration/accredtion-registration.component';
import { ProtocolRegistrationComponent } from './protocolRegistration/protocolRegistration.component';
import { PasswordDirective } from './directives/password.directive';
import { EscortRegistrationSignupComponent } from './escortRegistration/escort-registration-signup/escort-registration-signup.component';
import { SportsSpecificVolunteerComponent } from './sportsSpecificVolunteer/sportsSpecificVolunteer.component';
import { ChefDeMissionRegistrationComponent } from './chef-de-mission-registration/chef-de-mission-registration.component';
import { NodalOfficerRegistrationComponent } from './nodal-officer-registration/nodal-officer-registration.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';
import { CommonStateUniversitySearchComponent } from './standalone-component/common-state-university-search/common-state-university-search.component';
import { FilePathReplaceInterceptor } from './file-path-replace.interceptor';
import { MaintenancePageComponent } from './maintenance-page/maintenance-page.component';
import { NgOtpInputModule } from 'ng-otp-input';
import { EmailAndPhoneNoMaskPipe } from './pipes/email-and-phone-no-mask.pipe';
import { DisableClipboardCopyPasteDirective } from './directives/disableClipboardCopyPaste.directive';
import { PeTeacherComponent } from './pe-teacher/pe-teacher.component';


@NgModule({
  declarations: [		
    AppComponent,
    LoginComponent,
    RegisterComponent,
    AcademySignupComponent,
    AthleteSignupComponent,
    CoachSignupComponent,
    SportScientistSignupComponent,
    ForgotPasswordComponent,
    ForgotUseridComponent,
    MenuListComponent,
    OnlyalphabetsDirective,
    ManagerRegistraionsComponent,
    OnlyNumericDirective,
    MobileNumberDirective,
    EmailDirective,
    AlphanumericSpecialDirective,
    PasswordDirective,
    EscortRegistrationSignupComponent,
    TechnicalOfficialComponent,
    CompetitionRegistrationComponent,
    VolunteerRegistrationComponent,
    // OtpVerificationComponent
    AccredtionRegistrationComponent,
    ProtocolRegistrationComponent,
    SportsSpecificVolunteerComponent,
    ChefDeMissionRegistrationComponent,
    NodalOfficerRegistrationComponent,
    PageNotFoundComponent,
    MaintenancePageComponent,
    EmailAndPhoneNoMaskPipe,
    DisableClipboardCopyPasteDirective,
   ],
  imports: [
    BrowserModule,
    
    BrowserAnimationsModule,
    AppRoutingModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    LoaderComponent,
    MatIconModule,
    MatButtonModule,

    OtpVerificationComponent,

    MaterialModule,
    ReactiveFormsModule,
    CommonModule,
    LoaderComponent,
    MatDialogModule,
    CommonStateUniversitySearchComponent,
    NgOtpInputModule
    
  ],
  providers: [
    { provide: LocationStrategy, useClass: HashLocationStrategy },
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: FilePathReplaceInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
