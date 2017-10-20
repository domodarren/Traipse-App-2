import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'tour_list',
	templateUrl: 'tour_list.html'
})

export class TourList {
    pageName: string = "TourList";

	constructor(public navCtrl: NavController) {
	}
}
