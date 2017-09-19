import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'page-countdown',
	templateUrl: 'countdown.html'
})

//********************************************
export class CountdownPage {
	link_text: any;
	sponsor: any;
	timer: any;

	constructor(
		public navCtrl: NavController
	) {
		this.link_text = "DOCS";
		this.sponsor = {
			'label': 'Farmer’s Market',
			'image': 'assets/images/placeholder/sponsor_002.jpg',
			'link': 'http://www.apple.com/' //link to website. makes the logo active
		};
		this.timer = 3;

		this.reduce_timer();
	}

	//*****************
	reduce_timer() {
		setTimeout(() => {
			if (this.timer > 1) {
				this.timer--;
				this.reduce_timer();
			} else {
				this.page_dismiss();
			}
		}, 1000);
	}

	//*****************
	view_sponsor() {
		if (this.sponsor && this.sponsor.link) {
			console.log('------redirect to this sponsor: ' + this.sponsor.link);
		} else {
			this.page_dismiss();
		}
	}

	//*****************
	page_dismiss() {
		//will want to add a stop timer function here
		console.log('page dismiss');
	}
}
