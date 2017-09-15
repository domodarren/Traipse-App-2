import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseData } from '../../traipse-data.service';

import { Facebook, FacebookLoginResponse } from '@ionic-native/facebook';
import { GooglePlus } from '@ionic-native/google-plus';

@Component({
	selector: 'page-login',
    templateUrl: 'login.html'
})

export class Login {
    formData: any = { email: '', password: '' };
    errorState: string = '';

    constructor(
        public navCtrl: NavController,
        private traipseUser: TraipseUser,
        private traipseData: TraipseData,
        private fb: Facebook,
        private gPlus: GooglePlus
    ) {
	}

	login() {
        this.traipseUser.login(this.formData.email, this.formData.password)
            .then(email => {
                console.log(email,'logged in successfully')
                this.errorState = '';

                this.traipseData
                    .loadData()
                    .then(() => console.log('player data load'))
                    .catch((e) => console.log('data load failed',e));

                setTimeout(() => this.navCtrl.parent.parent.pop(), 1000);
            })
            .catch(err => {
                console.log('login error',err);
                this.errorState = 'Login incorrect';
            });
	}

	loginFacebook() {
        this.fb
            .login(['email'])
            .then((res: FacebookLoginResponse) => {
                console.log('facebook login intermediate result',res);
                this.traipseUser
                    .facebookLogin(res)
                    .then(email => {
                        console.log(email,'fb logged in successfully')
                        this.errorState = '';
        
                        this.traipseData
                            .loadData()
                            .then(() => console.log('player data load'))
                            .catch((e) => console.log('data load failed',e));

                        setTimeout(() => this.navCtrl.parent.parent.pop(), 1000);
                    })
                    .catch(err => {
                        console.log('facebook login failure',err);
                        this.errorState = 'Facebook login failed';
                    });

            })
            .catch(e => {
                console.log('Facebook login network error',e)
                this.errorState = 'Facebook login failed';
            });
	}

	loginGoogle() {
        this.gPlus
            .login({})
            .then(res => {
                console.log('google login intermediate result',res);
                this.traipseUser
                    .googleLogin(res)
                    .then(email => {
                        console.log(email,'google logged in successfully');
                        this.errorState = '';
        
                        this.traipseData
                            .loadData()
                            .then(() => console.log('player data load'))
                            .catch((e) => console.log('data load failed',e));

                        setTimeout(() => this.navCtrl.parent.parent.pop(), 1000);
                    })
                    .catch(err => {
                        console.log('google login failure',err);
                        this.errorState = 'Google login failed';
                    });

            })
            .catch(e => {
                console.log('google login network error',e)
                this.errorState = 'Google login failed';
            });
	}

    logout() {
        this.traipseUser.logout().then(() => console.log('logged out'));
        this.gPlus.disconnect();
        this.fb.logout();
    }

	recoverPassword() {
        if(!this.formData.email) {
            this.errorState = 'Please enter an email address';
            return;
        }
        this.traipseUser
            .resetPassword(this.formData.email)
            .then(() => this.errorState = 'Password reset email sent')
            .catch(() => this.errorState = 'Password reset failed; please contact support');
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
