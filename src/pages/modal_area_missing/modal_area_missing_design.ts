import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';

@Component({
	selector: 'modal-area_missing',
	templateUrl: 'modal_area_missing.html'
})

//********************************************
export class ModalAreaMissing {
	link_text: any;
	parameters: any;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
	) {
		this.link_text = "DOCS";
		this.parameters = params.data;
	}

	//*****************
	dismiss() {
		this.viewCtrl.dismiss();
	}

	//*****************
	send_tour_request() {
		console.log('----send add tour request for: ' + this.parameters.title);
	}
}
