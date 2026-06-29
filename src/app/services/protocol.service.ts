import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProtocolService {

  constructor(private http:HttpClient) { }



  registerProtocol(payloads:any){
    return this.http.post(`${environment.apiURL}Registration/ProtocolDignitariesRegistration`, payloads)

  }
}
