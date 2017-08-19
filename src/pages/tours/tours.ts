import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'page-tours',
	templateUrl: 'tours.html'
})

export class ToursPage {
	link_text: any;

	constructor(public navCtrl: NavController) {
		this.link_text = "docs";
	}
}
