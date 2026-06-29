import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { LoaderComponent } from 'src/app/loader/loader.component';
import { MaterialModule } from 'src/app/material.module';
import { RegistrationService } from 'src/app/services/registration.service';

@Component({
  selector: 'app-common-state-university-search',
  templateUrl: './common-state-university-search.component.html',
  styleUrls: ['./common-state-university-search.component.scss'],
  standalone:true,
  imports:[CommonModule,ReactiveFormsModule,MaterialModule,LoaderComponent]
})
export class CommonStateUniversitySearchComponent implements OnInit {
  @ViewChild('insttSearch', {static: false}) insttSearch?: ElementRef<HTMLInputElement>;
  state_univ_form!:FormGroup;
  loader:boolean = false;
  subject:Subject<any> = new Subject();
  gamesListData:any;
  state_UniListData:any;
  filter_State_UniListData:any;
  subscription:Subscription = new Subscription();
  insttNameSearch: FormControl = new FormControl(null);
  @Input() callComponentType:any
  @Output() childDataEmitter = new EventEmitter()

  constructor(private registrationService:RegistrationService,private rootFormGroup: FormGroupDirective) { }

  ngOnInit() {
    this.getGamesList();
    this.state_univ_form = this.rootFormGroup.control;
    this.subscription.add(
      this.insttNameSearch.valueChanges.subscribe((value) => {
        if (value && this.state_UniListData?.length)
          this.filter_State_UniListData = this.state_UniListData.filter(
            (item:any) => item.st_Uni_name?.toLowerCase()?.trim()?.includes(value?.toLowerCase()?.trim())
          );
        else this.filter_State_UniListData = this.state_UniListData;
      })
    );
  }
//on change of games city drop should automatically selected
getGamesList(){
  this.loader = true;
  this.registrationService.gamesList().pipe(takeUntil(this.subject)).subscribe({
    next:(res:any)=>{
      this.loader = false;
      if(this.callComponentType===1){
        this.gamesListData = res;
      }else{
        const filterData = res.filter((item:any)=>item.gameType!=4)
        this.gamesListData = filterData
      }
    },
    error:(err)=>{
      this.loader = false;
      console.error(err)
    }      
  })
}
checkGames(){
  // console.log(this.state_univ_form.get('gametype_id')?.value)  
  if(this.state_univ_form.get('gametype_id')?.value == '' || this.state_univ_form.get('gametype_id')?.value ==null){
    this.state_univ_form.get('gametype_id')?.markAllAsTouched();
  }
}
gamesChange(games:any){
  this.state_univ_form.get('part_state_uni')?.reset('');
  let gameData = this.gamesListData.filter((data:any)=>{
    if(data.id==games) return data
  })
  // console.log(gameData)
  this.get_St_UniList(gameData[0].gameType)    
}

get_St_UniList(gameType:number){
  this.state_UniListData = [];
  this.filter_State_UniListData = [];
  this.loader = true;
  this.registrationService.state_UniList(gameType).pipe(takeUntil(this.subject)).subscribe({
    next:(res:any)=>{
      this.loader = false;
      // console.log(res)
      this.state_UniListData = this.filter_State_UniListData = res;
    },
    error:(err)=>{
      this.loader = false;
      console.error(err)
    }
  })
}
onInsttNameSelectOpen() {
  this.insttSearch?.nativeElement.focus();
}

onInsttSearchBlur() {
  setTimeout(() => {
    this.insttNameSearch.setValue('');
  }, 400);
}
stateUniChange(event:any){
  // console.log(event)
  const filterdata = this.filter_State_UniListData.filter((item:any)=>item.st_Uni_id===event)
  this.childDataEmitter.emit(filterdata);
  
}

ngOnDestroy(){
  this.subject.unsubscribe();
  this.subscription.unsubscribe();
}
}
