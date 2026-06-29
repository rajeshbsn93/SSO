import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AcademySigninComponent } from './academy-registration/academy-signin/academy-signin.component';
import { AcademySignupComponent } from './academy-registration/academy-signup/academy-signup.component';
import { AthleteSigninComponent } from './athlete-registration/athlete-signin/athlete-signin.component';
import { AthleteSignupComponent } from './athlete-registration/athlete-signup/athlete-signup.component';
import { CoachSigninComponent } from './coach-registration/coach-signin/coach-signin.component';
import { CoachSignupComponent } from './coach-registration/coach-signup/coach-signup.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { ForgotUseridComponent } from './forgot-userid/forgot-userid.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { SportScientistSignupComponent } from './sport-scientist-registration/sport-scientist-signup/sport-scientist-signup.component';
import { SportScientistSigninComponent } from './sport-scientist-registration/sport-scientist-signin/sport-scientist-signin.component';
import { CompetitionRegistrationComponent } from './competition-registration/competition-registration.component';
import { TechnicalOfficialComponent } from './technicalOfficial/technicalOfficial.component';
import { VolunteerRegistrationComponent } from './volunteerRegistration/volunteerRegistration.component';
import { ManagerRegistraionsComponent } from './manager-registraions/manager-registraions.component';
import { AccredtionRegistrationComponent } from './accredtion-registration/accredtion-registration.component';
import { ProtocolRegistrationComponent } from './protocolRegistration/protocolRegistration.component';
import { EscortRegistrationSigninComponent } from './escortRegistration/escort-registration-signin/escort-registration-signin.component';
import { EscortRegistrationSignupComponent } from './escortRegistration/escort-registration-signup/escort-registration-signup.component';
import { SportsSpecificVolunteerComponent } from './sportsSpecificVolunteer/sportsSpecificVolunteer.component';
import { ChefDeMissionRegistrationComponent } from './chef-de-mission-registration/chef-de-mission-registration.component';
import { NodalOfficerRegistrationComponent } from './nodal-officer-registration/nodal-officer-registration.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';
import { MaintenancePageComponent } from './maintenance-page/maintenance-page.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'registration',
    component: RegisterComponent,
  },
  {
    path: 'academy-signup',
    component: AcademySignupComponent,
  },
  {
    path: 'academy-signin',
    component: AcademySigninComponent,
  },
  {
    path: 'athlete-signup',
    component: AthleteSignupComponent,
  },
  {
    path: 'athlete-signin',
    component: AthleteSigninComponent,
  },
  {
    path: 'booking-signup',
    loadComponent: () =>
      import(
        './booking-registration/booking-signup/booking-signup.component'
      ).then((comp) => comp.BookingSignupComponent),
  },
  {
    path: 'booking-signin',
    loadComponent: () =>
      import(
        './booking-registration/booking-signin/booking-signin.component'
      ).then((comp) => comp.BookingSigninComponent),
  },
  {
    path: 'competionManager',
    component: CompetitionRegistrationComponent,
  },
  {
    path: 'technicalofficial',
    component: TechnicalOfficialComponent,
  },

  {
    path: 'managerRegistration',
    component: ManagerRegistraionsComponent,
  },
  {
    path: 'accreditationRegistration',
    component: AccredtionRegistrationComponent,
  },
  {
    path: 'protocolDignitariesRegistration',
    component: ProtocolRegistrationComponent,
  },
  {
    path: 'volunterRegistration',
    component: VolunteerRegistrationComponent,
  },
  {
    path: 'sportSpecificVolunterRegistration',
    component: SportsSpecificVolunteerComponent,
  },
  {
    path: 'coach-signup',
    component: CoachSignupComponent,
  },
  {
    path: 'coach-signin',
    component: CoachSigninComponent,
  },
  {
    path: 'sport-scientist-signup',
    component: SportScientistSignupComponent,
  },
  {
    path: 'sport-scientist-signin',
    component: SportScientistSigninComponent,
  },
  {
    path: 'escortRegistration-signup',
    component: EscortRegistrationSignupComponent,
  },
  {
    path: 'escortRegistration-signin',
    component: EscortRegistrationSigninComponent,
  },
  {
    path: 'chef-de-mission-registration',
    component: ChefDeMissionRegistrationComponent,
  },
  {
    path: 'nodal-officer-registration',
    component: NodalOfficerRegistrationComponent,
  },
  {
    path: 'forgot-userid',
    component: ForgotUseridComponent,
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordComponent,
  },
  {
    path:'pe-teacher',
    loadComponent: ()=> import('./pe-teacher/pe-teacher.component').then(c=>c.PeTeacherComponent)
  },
  {
    path: 'page-not-found',
    component: PageNotFoundComponent,
  },
  {
    path: '**',
    redirectTo: 'page-not-found',
    pathMatch: 'full',
  },
  // {
  //   path:'maintenance',  component:MaintenancePageComponent
  // },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
