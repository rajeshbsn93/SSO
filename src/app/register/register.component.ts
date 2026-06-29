import { Component } from '@angular/core';
import { EncryptionService } from '../services/encryption.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  constructor(
    private encryptionService:EncryptionService
  ){}

  goToPreviousPage() {
    window.history.back();
  }
  aadhaarRegistration(registrationRole:number){
    let navigateUrl = ''
      let stateVal=registrationRole+'_'+0
      let encyVal = this.encryptionService.encryptionAES(stateVal)
      // navigateUrl = `https://digilocker.meripehchaan.gov.in/public/oauth2/1/authorize?response_type=code&client_id=US8F7809DD&redirect_uri=http://192.168.23.254:105&state=${encyVal}&code_challenge=j7ArcsN1DD1SDHIUSsDOXaJkb6YVaUEDelo1wpempko&code_challenge_method=S256`      
      
      if(environment.digiLockerAadhaar=='staging'){
        navigateUrl = `https://digilocker.meripehchaan.gov.in/public/oauth2/1/authorize?response_type=code&client_id=US8F7809DD&redirect_uri=http://192.168.23.254:105&state=${encyVal}&code_challenge=j7ArcsN1DD1SDHIUSsDOXaJkb6YVaUEDelo1wpempko&code_challenge_method=S256`
      }else{
        navigateUrl = `https://digilocker.meripehchaan.gov.in/public/oauth2/1/authorize?response_type=code&client_id=TZ041DAA02&redirect_uri=https://nsrs.kheloindia.gov.in/digilocker&state=${encyVal}&code_challenge=j7ArcsN1DD1SDHIUSsDOXaJkb6YVaUEDelo1wpempko&code_challenge_method=S256`
      }
      window.open(navigateUrl,'_blank')
  }
}
