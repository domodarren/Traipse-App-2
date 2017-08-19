import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'tour_list',
	templateUrl: 'tour_list.html'
})

export class TourList {
	link_text: any;

	constructor(public navCtrl: NavController) {
		this.link_text = "docs";
	}
}
