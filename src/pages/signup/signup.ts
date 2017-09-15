import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUser } from '../../traipse-user.service';

@Component({
	selector: 'page-signup',
    templateUrl: 'signup.html'
})

export class Signup {
    formData: Object = { name: '', email: '', password: '' };

    constructor(
        public navCtrl: NavController,
        private traipseUser: TraipseUser
    ) {
	}

	register() {
		console.log('----');
		console.log(this.formData);
	}

	registerFacebook() {
		console.log('----facebook');
	}

	registerGoogle() {
		console.log('----google');
	}

	viewTermsOfUse() {
		console.log('----view terms of use');
	}

	viewPrivacyPolicy() {
		console.log('----view privacy policy');
	}

	viewFAQ() {
		console.log('----view faq');
	}
}
