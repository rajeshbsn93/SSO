import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";

@Injectable({
    providedIn:'root'
})

export class AadhaarRegistrationService{
    constructor(
        private _http:HttpClient
    ){}

    get_User_Aadhar_Detail(token:string){
        return this._http.get(environment.apiURL+'Registration/Get_User_Aadhar_Detail?Token='+token)
    }
}