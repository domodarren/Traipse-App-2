import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'page-intro',
	templateUrl: 'intro.html'
})

//********************************************
export class IntroPage {
	link_text: any;

	constructor(
		public navCtrl: NavController
	) {
		this.link_text = "DOCS";
	}
}
