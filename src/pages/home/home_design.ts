import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
  selector: 'page-home',
  templateUrl: 'home.html'
})

export class HomePage {
  link_text: any;

  constructor(public navCtrl: NavController) {
      this.link_text = " DOCS ";


  }

}
