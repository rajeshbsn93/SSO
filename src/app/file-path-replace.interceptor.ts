import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { EncryptionService } from './services/encryption.service';

@Injectable()
export class FilePathReplaceInterceptor implements HttpInterceptor{

constructor( private encryptionService:EncryptionService) { }
intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  let instanceBody = req.body instanceof FormData;
  if(req.method.includes("POST") && !instanceBody){
      let modifiedRequest = req.clone({
          body: this.removeAppIdUploadedFile(req.body)
      })
      return next.handle(modifiedRequest)
  }
  return next.handle(req).pipe(
    tap((response)=>{
      if(response instanceof HttpResponse && instanceBody){
        // console.log(response instanceof HttpResponse, instanceBody)
        response = response.clone({
          body:this.replaceFileExtensions(response.body)
        })
      }
    })
  )
}
// This Method for concatinate appId=VxWBAJPTCb4= in each image path of HttpResponse
private replaceFileExtensions(data: any): any {
  const fileExtensions = ['.jpg', '.png', '.pdf', '.jpeg'];

  // Recursive function to traverse the object
  const traverse = (obj: any) => {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];			
        // If the value is a string and contains a file extension
        if (typeof value === 'string' && fileExtensions.some((ext) => value.toLowerCase().includes(ext))) {
          const extension = value.substring(value.lastIndexOf('.'));
          // obj[key] = value.replace(extension, `${extension}?appId=VxWBAJPTCb4=`);
          const aapidTime = encodeURIComponent(this.encryptionService.encryptionAES('NspXQBNv4c'+'_'+Date.now()))
          obj[key] = value.replace(extension, `${extension}?appId=${aapidTime} `);
        }			
        // If the value is an object or array, recursively traverse it
        else if (typeof value === 'object' && value !== null) {
          traverse(value);
        }
      }
    }
  };
  traverse(data);
  return data;
}
// This Method for remove appId=VxWBAJPTCb4= in each image path of HttpRequest
private removeAppIdUploadedFile(data:any){
  const fileExtensions = ['.jpg', '.png', '.pdf', '.jpeg'];
  // recursive function to traverse the object
  const traverse = (obj:any)=>{
      for(const key in obj){
          if(obj.hasOwnProperty(key)){
              const value = obj[key]
              // if the value is string and contains file extension and ?appId
              if(typeof value === 'string' && fileExtensions.some((ext)=> value.toLocaleLowerCase().includes(ext)) && value.includes('?appId')){
                obj[key]= value.split('?appId')[0]
              }
              // if value is an Object or Array, recursively traverse it
              else if(typeof value === 'object' && value !=null) traverse(value)
          }
      }
  }
  traverse(data)
  return data
}

}
