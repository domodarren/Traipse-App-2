import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'page-login',
	templateUrl: 'login.html'
})

//********************************************
export class Login {
	linkText: any;
	formData: any;

	TraipseUser: any;

	constructor(
		public navCtrl: NavController,
        public utils: TraipseUtils
	) {
		this.formData = {
			email: '',
			password: '',
		};
	}

	//*****************
	login() {
		console.log('----');
		console.log(this.formData);
	}

	//*****************
	loginFacebook() {
		console.log('----facebook');
	}

	//*****************
	loginGoogle() {
		console.log('----google');
	}

	//*****************
	recoverPassword() {
		console.log('----recover password');
	}

	//*****************
	viewTermsOfUse() {
		console.log('----view terms of use');
	}

	//*****************
	viewPrivacyPolicy() {
		console.log('----view privacy policy');
	}

	//*****************
	viewFAQ() {
		console.log('----view faq');
	}
}
