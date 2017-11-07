import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';

@Component({
	selector: 'modal-certificate',
	templateUrl: 'modal_certificate.html'
})

//********************************************
export class ModalCertificate {
	link_text: any;
	parameters: any;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
	) {
		this.link_text = "DOCS";
		this.parameters = params.data;

		//supply sample data if not provided (only for design page)
		if (!params.data.length) {
			this.parameters = {
				'title': 'Explore Staunton with a really long title',
				'number_of_stops': 35,
				'score': 3325,
				'time_to_complete': 97, //in minutes
				'leaderboard_position': 175,
				'tours_completed': 35
			}
		}
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	format_ordinal(number) {
		//https://stackoverflow.com/questions/13627308/add-st-nd-rd-and-th-ordinal-suffix-to-a-number

		var suffix = ['th', 'st', 'nd', 'rd'];
		var v = number % 100;

		return this.humanize_number(number) + (suffix[(v-20)%10] || suffix[v] || suffix[0]);
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	humanize_number(number) {
		//https://stackoverflow.com/questions/40661634/formatting-a-number-to-have-commas-at-every-1000-factor
		return (number).toLocaleString('en');
	}

	//*****************
	dismiss() {
		this.viewCtrl.dismiss();
	}
}
