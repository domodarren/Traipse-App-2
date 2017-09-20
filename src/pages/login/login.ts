import { Component, Inject } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseData } from '../../traipse-data.service';

import { Facebook, FacebookLoginResponse } from '@ionic-native/facebook';
import { GooglePlus } from '@ionic-native/google-plus';

import { EnvVariables } from '../../app/environments/environments.token';

import { TermsPage } from '../terms/terms';

@Component({
	selector: 'page-login',
    templateUrl: 'login.html'
})

export class Login {
    formData: any = { email: '', password: '' };
    errorState: string = '';
    loggedIn: boolean = false;

    termsPage: any;

    constructor(
        @Inject(EnvVariables) public env,
        public navCtrl: NavController,
        private traipseUser: TraipseUser,
        private traipseData: TraipseData,
        private fb: Facebook,
        private gPlus: GooglePlus
    ) {
        this.termsPage = TermsPage;
	}

    ionViewWillEnter() {
        this.traipseUser.isLoggedIn().then((status) => this.loggedIn = status);
    }

	login() {
        this.traipseUser.login(this.formData.email, this.formData.password)
            .then(email => {
                console.log(email,'logged in successfully')
                this.errorState = '';

                this.loggedIn = true;

                this.traipseData
                    .loadData()
                    .then(() => {
                        this.traipseData.pushCurrentArea();
                        console.log('player data load');
                    })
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
            .then((loginRes: FacebookLoginResponse) => {
                console.log('facebook login intermediate result 1',loginRes);
                // get email address and name from FB
                this.fb
                    .api('/me?fields=email,name&access_token='+loginRes.authResponse.accessToken, null)
                    .then(apiRes => {
                        console.log('facebook login intermediate result 2',apiRes);
                        this.traipseUser
                            .facebookLogin(loginRes, apiRes.email)
                            .then(email => {
                                console.log(email,'fb logged in successfully')
                                this.errorState = '';
        
                                this.loggedIn = true;
                
                                this.traipseData
                                    .loadData()
                                    .then(() => {
                                        this.traipseData.pushCurrentArea();
                                        console.log('player data load');
                                    })
                                    .catch((e) => console.log('data load failed',e));
        
                                setTimeout(() => this.navCtrl.parent.parent.pop(), 1000);
                            })
                            .catch(err => {
                                console.log('facebook login failure',err);
                                this.errorState = 'Facebook login failed';
                            });
                        })
                    .catch(err => {
                        console.log('error getting fb extended profile info',err);
                    })
            })
            .catch(e => {
                console.log('Facebook login network error',e)
                this.errorState = 'Facebook login failed';
            });
	}

	loginGoogle() {
        this.gPlus
            .login({
                webClientId: this.env.googleWebClientId,
                offline: true
            })
            .then(res => {
                console.log('google login intermediate result',res);
                this.traipseUser
                    .googleLogin(res)
                    .then(email => {
                        console.log(email,'google logged in successfully');
                        this.errorState = '';
        
                        this.loggedIn = true;
        
                        this.traipseData
                            .loadData()
                            .then(() => {
                                this.traipseData.pushCurrentArea();
                                console.log('player data load');
                            })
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
        this.loggedIn = false;
        this.traipseUser.logout().then(() => {
            console.log('logged out')
            this.traipseData.logoutData().then(() => {
                this.traipseData.pushCurrentArea();
            });
        });
        this.gPlus.disconnect().then(()=>{}).catch(()=>{});
        this.fb.logout().then(()=>{}).catch(()=>{});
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
        this.navCtrl.parent.parent.push(this.termsPage, {
            whichInfo: 'terms'
        });
	}

	viewPrivacyPolicy() {
        this.navCtrl.parent.parent.push(this.termsPage, {
            whichInfo: 'privacy'
        });
	}

	viewFAQ() {
        this.navCtrl.parent.parent.push(this.termsPage, {
            whichInfo: 'faq'
        });
	}
}
