import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { EncryptionService } from './encryption.service';

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {

  constructor(private http:HttpClient,private _encryptionService:EncryptionService) {}

  SignUp(oldOtpId:number,field:any,fieldType:any){
    return this.http.post(`${environment.apiURL}Registration/StartRegisteration?oldOtpId=${oldOtpId}`,{field,fieldType})
  }

  ConfirmRegisterationOtp(OtpId:number,otp:number){
    return this.http.post(`${environment.apiURL}Registration/ConfirmRegisterationOtp?OtpId=${OtpId}&otp=${otp}`,{})
  }

  AcademyRegistration(name:any,email:any,mobile:any,stateId:any,yearOfEstablishment:any,password:any,sportId:any){
    return this.http.post(`${environment.apiURL}Registration/AcademyRegisteration`,{name,email,mobile,stateId,yearOfEstablishment,password,sportId})
  }

  AthleteRegistration(payload:any){
    return this.http.post(`${environment.apiURL}Registration/AthleteRegisteration`,payload)
  }

  getBookingCategories(role_id?: number) {
    return this.http.get<IBookingCategory[]>(environment.apiURL + 'Master/Get_Role_Category', {params: {...(role_id && {role_id})}});
  }

  bookingRegistration(body: IBookingRegistrationPayload) {
    return this.http.post<string>(environment.apiURL + 'Registration/Save_registration_stadia_booking', body);
  }
  Get_Ki_game_districts_coresp(gametype: number, state_id:number) {
    return this.http.get(environment.apiURL + 'Master/Get_Ki_game_districts_coresp?gametype='+gametype+'&state_id='+ state_id);
  }

  CoachRegistration(
    name:string,
    email:string,
    mobile:string,
    gender:string,
    dateOfBirth:string,
    password:string,
    sportId:number, 
    profile_image: string,
    tshirt_size:string,
    st_uni_id:number,
    gametype_id:number,
    aadhar_token:string){
    return this.http.post(`${environment.apiURL}Registration/CoachRegisteration`,{
      name,
      email,
      mobile,
      gender,
      dateOfBirth,
      password,
      sportId, 
      enc_email: '', 
      profile_image,
      tshirt_size,
      st_uni_id,
      gametype_id,
      aadhar_token})
  }

  SportScientistRegistration(profile_image:string,name:string,email:string,mobile:string,gender:string,dateOfBirth:string,password:string,sportScienceId:number,
    tshirt_size:string,st_uni_id:number,gametype_id:number, aadhar_token:string){
    return this.http.post(`${environment.apiURL}Registration/SportsScientistRegistration`,{
      profile_image,
      name,email,mobile,
      gender,
      dateOfBirth,
      password,
      sportScienceId, 
      enc_email: '',
      tshirt_size,
      st_uni_id,
      gametype_id,
      aadhar_token})
  }

  competitionManagerRegistration(
    name:string,
    sport_id:any,
    mobile:string,
    email:string,
    city_name:string,
    gender:string,
    comm_address:string,
    user_name:string,
    password:string,
    img_path:string,
    st_uni_id:number,
    gametype_id:number,
    aadhar_token:string){
    return this.http.post(`${environment.apiURL}Registration/CompetitionManagerRegistration`,{
      name,
      sport_id,
      mobile,
      email,
      city_name,
      gender,
      comm_address,
      user_name,
      password,
      img_path,
      st_uni_id,
      gametype_id,
      aadhar_token
    })
  }

  technicalOfficialRegistration(formData:any){
    formData.comm_block_id=Number(formData.comm_block_id)
    formData.comm_city_id=Number(formData.comm_city_id)
    formData.comm_district_id=Number(formData.comm_district_id)
    formData.comm_state_id=Number(formData.comm_state_id)
    formData.pant_size=Number(formData.pant_size)
    formData.per_block_id=Number(formData.per_block_id)
    formData.per_city_id=Number(formData.per_city_id)
    formData.per_district_id=Number(formData.per_district_id)
    formData.per_state_id=Number(formData.per_state_id)
    formData.sport_id=Number(formData.sport_id)
    formData.password=this._encryptionService.encryptionAES(formData.password)
    return this.http.post(`${environment.apiURL}Registration/TechnicalOfficialRegistration`,formData)
  }

  saveVolunteerRegistration(formData:any){
    return this.http.post(`${environment.apiURL}Registration/volunteerRegistration`,formData)
  }

  getNSFDetailsOnSportId(sport_id:any,role_id:any){
    return this.http.get(`${environment.apiURL}Registration/Get_Tectical_Officer_Detail_By_Id?sport_id=${sport_id}&role_id=${role_id}`)
  }

  isAlreadyRegistered(value: string, type: string): Observable<boolean> {
    return this.http.get<boolean>(environment.apiURL + 'Registration/IsAlreadyExistCheck', {params: {value,type}});
  }

  generateRegistrationOtp(field:string,fieldType:string){
    return this.http.post(`${environment.apiURL}Registration/StartRegisteration?oldOtpId=0`,{field,fieldType})
  }

  confirmRegistrationOtp(otpId:any,otp:any){
    return this.http.post(`${environment.apiURL}Registration/ConfirmRegisterationOtp?OtpId=${otpId}&otp=${otp}`,{})
  }

  resendOtp(otpId:any){
    return this.http.post(`${environment.apiURL}Registration/ResendOtp?oldOtpId=${otpId}`,null)
  }

  StateList(){
    return this.http.get(`${environment.apiURL}Master/StateList`)
  }

  SportList(){
    return this.http.get(`${environment.apiURL}Master/SportList`)
  }

  getParaSportList() {
    return this.http.get('/assets/jsons/para-sport.json');
  }
  getDeafSportList() {
    return this.http.get('/assets/jsons/deaf-sport.json');
  }

  SportScienceList(){
    return this.http.get(`${environment.apiURL}Master/SportScienceList`)
  }

  uploadFile(formData:any){
    return this.http.post(`${environment.apiURL}Upload/UploadFile`,formData);
  }

  trackShirtSize(){
    return this.http.get(`${environment.apiURL}Master/Get_Blazer_Shirt_Size`)
  }

  pantSize(){
    return this.http.get(`${environment.apiURL}Master/GetPantSize`)
  }

  stateListOnCountry(countryId:number){
    return this.http.get(`${environment.apiURL}Master/StateMasterList?countryId=${countryId}`)
  }

  districtList(stateId:number){
    return this.http.get(`${environment.apiURL}Master/DistrictMasterList?state_id=${stateId}`)
  }

  blockList(districtId:number){
    return this.http.get(`${environment.apiURL}Master/BlockMasterList?districtId=${districtId}`)
  }

  cityList(stateId:number){
    return this.http.get(`${environment.apiURL}Master/CityMasterList?state_id=${stateId}`)
  }

  pincodeList(districtId:number){
    return this.http.get(`${environment.apiURL}Master/PincodeMasterList?districtId=${districtId}`)
  }

  getBankDetails(ifscCode:string){
    return this.http.get(`${environment.apiURL}Master/BankDetail/${ifscCode}`)
  }

  getDateFromServer(){
    return this.http.get(`${environment.apiURL}Utility/GetDateTime`,{responseType:'text'})
  }

  verifyDocumentFileExtension(file:any){
    var fileIndex = file.name.lastIndexOf(".") + 1;
    var fileExtension = file.name.substr(fileIndex, file.name.length).toLowerCase();
    return fileExtension;
  }

  getEntity(){
        return this.http.get(`${environment.apiURL}Master/GetprotocolEntity?Entitytype=1`)
  }

  gamesList(){
    return this.http.get(`${environment.apiURL}Master/GamesList`)
  }
  state_UniList(gameType:number){
    return this.http.get(`${environment.apiURL}Master/Get_St_UniList?gameType=${gameType}`)
  }
  getUserRole(userName:string){
    return this.http.get(`${environment.apiURL}Master/GetUserRole?userName=${userName}`)
  }
  PETRegisteration(payload:any){
    return this.http.post(`${environment.apiURL}Registration/PETRegisteration`,payload)
  }  

}

export interface IBookingCategory {
  role_detail_id: number;
  role_name: string;
  paid: boolean;
  free: boolean;
  gstin: boolean;
  auth_Letter: boolean;
}

export interface IBookingRegistrationPayload {
  user_name: string | null;
  role_Id: number;
  image_path: string;
  organization_name: string;
  contact_person_name: string;
  gender: string;
  email: string;
  mobile: string;
  dob: string;
  password: string;
}
