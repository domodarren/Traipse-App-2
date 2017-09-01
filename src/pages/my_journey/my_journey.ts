import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'page-my_journey',
	templateUrl: 'my_journey.html'
})

export class MyJourneyPage {
	link_text: any;

	constructor(public navCtrl: NavController) {
		this.link_text = "docs";
	}
}
