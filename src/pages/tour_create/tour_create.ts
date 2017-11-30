import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'page-tour_create',
	templateUrl: 'tour_create.html'
})

export class TourCreate {
    pageName: string = "TourCreate";

	constructor(public navCtrl: NavController) {
	}
}
