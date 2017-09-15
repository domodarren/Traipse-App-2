import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUser } from '../../traipse-user.service';

@Component({
	selector: 'page-login',
    templateUrl: 'login.html'
})

export class Login {
    formData: any = { email: '', password: '' };

    constructor(
        public navCtrl: NavController,
        private traipseUser: TraipseUser
    ) {
	}

	login() {
        this.traipseUser.login(this.formData.email, this.formData.password)
            .then(email => console.log(email,'logged in successfully'))
            .catch(err => console.log('login error',err));
	}

	loginFacebook() {
		console.log('----facebook');
	}

	loginGoogle() {
		console.log('----google');
	}

	recoverPassword() {
		console.log('----recover password');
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
