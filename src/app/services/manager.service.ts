import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ManagerService {
  constructor(private http:HttpClient) {}

  getSportList(){
    return this.http.get(`${environment.apiURL}Master/SportList`);
  }

  getUniversityList(){
    return this.http.get(`${environment.apiURL}Registration/Get_University_Detail`)
  }

  registerManager(payloads:any){
    return this.http.post(`${environment.apiURL}Registration/ManagerRegistration`, payloads)
  }

}
