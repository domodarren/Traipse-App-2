import { Component, ViewChild } from '@angular/core';
import { NavController, Slides } from 'ionic-angular';

@Component({
	selector: 'page-intro',
	templateUrl: 'intro.html'
})

//********************************************
export class IntroPage {
	link_text: any;

    @ViewChild(Slides) slides: Slides;

	constructor(
		public navCtrl: NavController
	) {
		this.link_text = "DOCS";
	}
}
