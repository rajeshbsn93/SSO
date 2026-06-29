import { HttpInterceptor } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { EncryptionService } from './services/encryption.service';



@Injectable()
export class AuthInterceptor implements HttpInterceptor {

	constructor(private injector:Injector) {}

	intercept(req:any,next:any) {
		let authService:any=this.injector.get(AuthenticationService)
		let token=JSON.parse(authService.getToken());
		const encryptionService = this.injector.get(EncryptionService)
		let tokenizedReq=req.clone({
			setHeaders:{
				authorization:`Bearer ${token}`,
				sessionId: authService.getSessionId(),
				pmatsemit:encryptionService.encryptionAES(Date.now()),				
				'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
			}
		});
		return next.handle(tokenizedReq);
		// .pipe(catchError((error: HttpErrorResponse) => {
		// 	console.log(error, error.status);
		// 	return EMPTY;
		// }))
		
	}	
}
