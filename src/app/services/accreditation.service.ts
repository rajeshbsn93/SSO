import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AccreditationService {
  constructor(private http: HttpClient) {}

  registerAccerdation(payloads: any) {
    return this.http.post(
      `${environment.apiURL}Registration/AccrediationRegistration`,
      payloads
    );
  }

  getOrganization() {
    return this.http.get(
      `${environment.apiURL}Master/GetResponsibleOragnisations`
    );
  }

  getMasterRCList(roleId: number) {
    return this.http.get<IGETRCList[]>(
      `${environment.apiURL}SuperAdmin/Get_RCUserList?Role_id=${roleId}`
    );
  }

  getEntityList(gameMasterID: number, accredEntityID: number): Observable<IEntityItem[]> {
    return this.http.get<IEntityItem[]>(
      environment.apiURL + 'Master/GetEntityList',
      { params: { gameMasterID, accredEntityID } }
    );
  }
  getEntityMappingList(accredEntityID:number){
    return this.http.get(`${environment.apiURL}Master/GetEntityMappingList?accredEntityID=${accredEntityID}`)
  }

}

export interface IEntityItem {
  entityId: number;
  entityName: string;
}

export interface IGETRCList {
  userId: number;
  userName: string;
  userDisplayName: string;
  roleName: string;
  role_id: number;
  mobileNo: string;
  phoneNo?: string;
  emailId: string;
  address: string;
  state_id: number;
}
