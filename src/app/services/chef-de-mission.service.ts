import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";

@Injectable({
    providedIn:'root'
})

export class ChefDeMissionService{
    constructor(private http:HttpClient){}

    registrationCDM(payloads:any){
      return  this.http.post(`${environment.apiURL}Registration/CDMRegistration`,payloads)
    }

}