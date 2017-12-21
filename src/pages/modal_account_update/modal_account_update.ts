import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';

@Component({
	selector: 'modal-account_update',
	templateUrl: 'modal_account_update.html'
})

//********************************************
export class ModalAccountUpdate {
    pageName: string = "ModalAccountUpdate";

    email: string = null;
    name: string = null;
    password: string = null;
    passwordConfirm: string = null;
    errorState: string = null;

    formType: string = null;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
        private utils: TraipseUtils,
	) {
		this.email = this.params.get('email');
		this.name = this.params.get('name');
        this.formType = this.params.get('formType');

        console.log(this.email,this.name,this.formType);
	}

	//*****************
	cancel() {
		this.viewCtrl.dismiss();
	}

	//*****************
	save() {
        // TODO: api stuff...
		this.viewCtrl.dismiss();
	}
}
