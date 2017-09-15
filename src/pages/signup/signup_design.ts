import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'page-signup',
	templateUrl: 'signup.html'
})

//********************************************
export class Signup {
	linkText: any;
	formData: any;

	constructor(
		public navCtrl: NavController,
        public utils: TraipseUtils
	) {
		this.formData = {
			name: '',
			email: '',
			password: '',
		};
	}

	//*****************
	register() {
		console.log('----');
		console.log(this.formData);
	}

	//*****************
	registerFacebook() {
		console.log('----facebook');
	}

	//*****************
	registerGoogle() {
		console.log('----google');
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
