
import { RegistrationService } from '../services/registration.service';


export class Common {
public static registrationServirce :any = RegistrationService
    public static Upload(formData:any){
     this.registrationServirce.uploadFile(formData).subscribe({
        next: (response: any) => {

            return response

 }
})
    }





















}