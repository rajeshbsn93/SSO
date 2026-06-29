import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-loader',
  template: `
    <ng-container>
      <div class="container-wrap-loader" style="position: fixed; left: 0; top: 0; width: 100%; height: 100%; margin: auto; z-index: 1100; 
        background: rgba(0,0,0,0.75); display: flex; align-items: center; justify-content: center;">
        <div class="loader">
          <img src="assets/images/SAIgif.gif" style="max-width: 250px;">
        </div>
      </div>
    </ng-container>
  `,
  standalone:true,
  imports:[]
})
export class LoaderComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
