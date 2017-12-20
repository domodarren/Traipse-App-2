import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'modal-account_update',
	templateUrl: 'modal_account_update.html'
})

//********************************************
export class ModalAccountUpdate {
	parameters: any;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
        private utils: TraipseUtils,
	) {
		this.parameters = params.data;

		//supply sample data if not provided (only for design page)
		if (!params.data.email) {
			this.parameters = {
				'email': 'test@geocities.com',
				'password': 'test',
				'password_confirm': 'test',
			}
		}
	}

	//*****************
	dismiss() {
		this.viewCtrl.dismiss();
	}

	//*****************
	cancel() {
		this.viewCtrl.dismiss();
	}

	//*****************
	save() {
//		this.viewCtrl.dismiss();
		console.log(this.parameters);
	}
}
