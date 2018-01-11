import { Component, Inject, ViewChild } from '@angular/core';
import { NavController, LoadingController, Content } from 'ionic-angular';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseData } from '../../traipse-data.service';

import { Facebook, FacebookLoginResponse } from '@ionic-native/facebook';
import { GooglePlus } from '@ionic-native/google-plus';

import { EnvVariables } from '../../app/environments/environments.token';

import { TermsPage } from '../terms/terms';

@Component({
	selector: 'page-signup',
    templateUrl: 'signup.html'
})

export class Signup {
    pageName: string = "Signup";

    @ViewChild(Content) content: Content;
    loginTabIndex: number = 0; //may change if layout changes!

    formData: any = { name: '', email: '', password: '', password2: '' };
    loggedIn: boolean = false;
    errorState: string = '';

    termsPage: any;

    constructor(
        @Inject(EnvVariables) public env,
        public navCtrl: NavController,
        private traipseUser: TraipseUser,
        private traipseData: TraipseData,
        private fb: Facebook,
        private gPlus: GooglePlus,
        private loadingCtrl: LoadingController
    ) {
        this.termsPage = TermsPage;
	}

    ionViewDidEnter() {
        this.traipseUser.isLoggedIn().then((status) => this.loggedIn = status);
    }

    switchToLogin() {
        this.navCtrl.parent.select(this.loginTabIndex);
    }

	register() {
        if(!this.formData.email || !this.formData.password) {
            this.errorState = 'Please fill in email and password.';
            this.content.scrollToTop();
            return;
        }
        if(this.formData.password != this.formData.password2) {
            this.errorState = 'Passwords don\'t match.';
            this.content.scrollToTop();
            return;
        }
        this.errorState = '';

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Registering'
        });
        loading.present();

        this.traipseUser
            .register(this.formData.name, this.formData.email, this.formData.password)
            .then(email => {
                console.log(email,'registered successfully')
                this.errorState = 'You\'re registered!'; // Please check your email for confirmation.';

                this.loggedIn = true;

                this.traipseData
                    .loginData()
                    .then(() => {
                        this.traipseData.loadData()
                            .then(() => {
                                console.log('player data load');
                                loading.dismiss();

                                setTimeout(() => this.navCtrl.parent.parent.pop(), 2000);
                            })
                            .catch((e) => console.log('data load failed',e));
                    });

            })
            .catch(err => {
                if(err.status == 'fail') {
                    // network call succeeded; server rejected for some other reason
                    this.errorState = 'Registration failed: '+err.msg;
                    this.content.scrollToTop();
                    loading.dismiss();
                } else {
                    console.log('registration network problem',err);
                    this.errorState = 'Network failure registering; please try again later.';
                    this.content.scrollToTop();
                    loading.dismiss();
                }
            })

	}

    //TODO: these functions are basically copied from pages/login/login.ts; 
    //would be better to find a way to consolidate them
	registerFacebook() {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Registering'
        });
        loading.present();

        this.fb
            .login(['email'])
            .then((loginRes: FacebookLoginResponse) => {
                console.log('facebook login intermediate result 1',loginRes);
                // get email address and name from FB
                this.fb
                    .api('/me?fields=email,name&access_token='+loginRes.authResponse.accessToken, null)
                    .then(apiRes => {
                        this.traipseUser
                            .facebookLogin(loginRes, apiRes.email)
                            .then(email => {
                                console.log(email,'fb logged in successfully')
                                this.errorState = 'You\'ve registered using Facebook!';
        
                                this.loggedIn = true;
                
                                this.traipseData
                                    .loginData()
                                    .then(() => {
                                        this.traipseData.loadData()
                                            .then(() => {
                                                console.log('player data load');
                                                loading.dismiss();

                                                setTimeout(() => this.navCtrl.parent.parent.pop(), 2000);
                                            })
                                            .catch((e) => {
                                                console.log('data load failed',e);
                                                loading.dismiss();

                                                setTimeout(() => this.navCtrl.parent.parent.pop(), 2000);
                                            });
                                    });
                            })
                            .catch(err => {
                                console.log('facebook login failure',err);
                                this.errorState = 'Facebook login failed';
                                this.content.scrollToTop();
                                loading.dismiss();
                            });
                        })
                    .catch(err => {
                        console.log('error getting fb extended profile info',err);
                        this.content.scrollToTop();
                        loading.dismiss();
                    })
            })
            .catch(e => {
                console.log('Facebook login network error',e)
                loading.dismiss();
                this.errorState = 'Facebook login failed';
                this.content.scrollToTop();
            });
	}

	registerGoogle() {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Registering'
        });
        loading.present();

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
                            .loginData()
                            .then(() => {
                                this.traipseData.loadData()
                                    .then(() => {
                                        console.log('player data load');
                                        loading.dismiss();
                                        setTimeout(() => this.navCtrl.parent.parent.pop(), 2000);
                                    })
                                    .catch((e) => {
                                        console.log('data load failed',e);
                                        loading.dismiss();
                                        setTimeout(() => this.navCtrl.parent.parent.pop(), 2000);
                                    });
                            });

                    })
                    .catch(err => {
                        console.log('google login failure',err);
                        loading.dismiss();
                        this.content.scrollToTop();
                        this.errorState = 'Google login failed';
                    });

            })
            .catch(e => {
                console.log('google login network error',e)
                loading.dismiss();
                this.content.scrollToTop();
                this.errorState = 'Google login failed';
            });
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
