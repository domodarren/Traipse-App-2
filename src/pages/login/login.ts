import { Component, Inject, ViewChild } from '@angular/core';
import { NavController, AlertController, LoadingController, Content } from 'ionic-angular';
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
    pageName: string = "Login";

    @ViewChild(Content) content: Content;

    signupTabIndex: number = 1; //may change if layout changes!
    dismissTimeout: number = 4000; //ms till window auto-closes after successful login

    formData: any = { email: '', password: '' };
    errorState: string = '';
    loggedIn: boolean = false;

    termsPage: any;

    constructor(
        @Inject(EnvVariables) public env,
        private navCtrl: NavController,
        private alertCtrl: AlertController,
        private traipseUser: TraipseUser,
        private traipseData: TraipseData,
        private fb: Facebook,
        private gPlus: GooglePlus,
        private loadingCtrl: LoadingController
    ) {
        this.termsPage = TermsPage;
        console.log(this.content);
	}

    ionViewWillEnter() {
        this.traipseUser.isLoggedIn().then((status) => this.loggedIn = status);
    }

    switchToSignup() {
        this.navCtrl.parent.select(this.signupTabIndex);
    }

	login() {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Logging in'
        });
        loading.present();

        this.traipseUser.login(this.formData.email, this.formData.password)
            .then(email => {
                console.log(email,'logged in successfully')
                this.errorState = '';

                this.loggedIn = true;

                this.traipseData.loginData().then(() => {
                    this.traipseData
                        .loadData()
                        .then(() => {
                            console.log('player data load');
                            loading.dismiss();

                            this.closeTimeout();
                        })
                        .catch((e) => {
                            console.log('data load failed',e);
                            loading.dismiss();

                            this.closeTimeout();
                        });
                });

            })
            .catch(err => {
                console.log('login error',err);
                loading.dismiss();
                this.content.scrollToTop();
                this.errorState = 'Login incorrect';
            });
	}

	loginFacebook() {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Logging in'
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
                        console.log('facebook login intermediate result 2',apiRes);
                        this.traipseUser
                            .facebookLogin(loginRes, apiRes.email)
                            .then(email => {
                                console.log(email,'fb logged in successfully')
                                this.errorState = '';
        
                                this.loggedIn = true;
                
                                this.traipseData.loginData().then(() => {
                                    this.traipseData
                                        .loadData()
                                        .then(() => {
                                            console.log('player data load');
                                            loading.dismiss();
                                            this.closeTimeout();
                                        })
                                        .catch((e) => {
                                            console.log('data load failed',e);
                                            loading.dismiss();
                                            this.closeTimeout();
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
                        this.errorState = 'Facebook login failed';
                        this.content.scrollToTop();
                        loading.dismiss();
                    })
            })
            .catch(e => {
                console.log('Facebook login network error',e)
                this.errorState = 'Facebook login failed';
                loading.dismiss();
            });
	}

	loginGoogle() {
        window.console.log = (...args) => {
            window.alert(args.map(a => {
                if (typeof a === 'object') {
                    return JSON.stringify(a);
                } else {
                    return a.toString();
                }
            }).join(' / '));
        }

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Logging in'
        });
        loading.present();

        console.log('this.env.googleWebClientId: ' + this.env.googleWebClientId);
        window['plugins'].googleplus.login({webClientId: this.env.googleWebClientId,
            offline: true
        }, () => window.alert('success'), err => window.alert('failure ' + err.message));
        console.log('issued call to window.plugins.googlePlusLogin');

        // try {
        //     this.gPlus
        //         .login({
        //             webClientId: this.env.googleWebClientId,
        //             offline: true
        //         })
        //         .then(res => {
        //             console.log('google login intermediate result',res);
        //             this.traipseUser
        //                 .googleLogin(res)
        //                 .then(email => {
        //                     console.log(email,'google logged in successfully');
        //                     this.errorState = '';
            
        //                     this.loggedIn = true;
            
        //                     this.traipseData.loginData().then(() => {
        //                         this.traipseData
        //                             .loadData()
        //                             .then(() => {
        //                                 console.log('player data load');
        //                                 loading.dismiss();
        //                                 this.closeTimeout();
        //                             })
        //                             .catch((e) => {
        //                                 console.log('data load failed',e);
        //                                 loading.dismiss();
        //                                 this.closeTimeout();
        //                             });
        //                     });

        //                 })
        //                 .catch(err => {
        //                     console.log('google login failure',err);
        //                     this.errorState = 'Google login failed';
        //                     this.content.scrollToTop();
        //                     loading.dismiss();
        //                 });

        //         })
        //         .catch(e => {
        //             alert('google login network error ' + e.message);
        //             console.log('google login network error',e)
        //             this.errorState = 'Google login failed';
        //             this.content.scrollToTop();
        //             loading.dismiss();
        //         });
        // } catch (err) {
        //     alert('failed ' + err.message);
        // }
	}

    logout(force: boolean = false) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Logging out'
        });
        loading.present();

        this.traipseData.logoutData(force)
            .then(() => {
                this.loggedIn = false;
                this.traipseUser.logout().then(() => {
                    loading.dismiss();
                    console.log('logged out')
                });
            })
            .catch((err) => {
                loading.dismiss();
                if(err == 'sync_failed') {
                    this.confirmLogoutAlert();
                } else {
                    console.log('unknown error with logoutData');
                    this.showError('logout');
                }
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

    private confirmLogoutAlert() {
        let buttons = [
            {
                text: 'Yes, proceed',
                cssClass: 'secondary',
                handler: () => {
                    this.logout(true); //re-try with force param
                }
            },
            {
                text: 'No, cancel',
                cssClass: 'grey',
                role: 'cancel',
                handler: () => {
                    this.logoutLaterMsg(); //just show 'try later' popup
                }
            }
        ];

        let alertOptions = {
            title: 'Sync problem',
            subtitle: 'There\'s been a problem syncing your offline data; if you continue logout, some of your progress may be lost. Continue anyway?',
            enableBackdropDismiss: false, 
            cssClass: 'primary',
            buttons: buttons
        };

        this.alertCtrl.create(alertOptions).present();
    }

    private logoutLaterMsg() {
        let buttons = [
            {
                text: 'OK',
                cssClass: 'secondary',
                handler: () => {
                    // nothing
                }
            }
        ];

        let alertOptions = {
            title: 'Try again later',
            subtitle: 'Please try again in a few minutes. Make sure you have a good network connection!',
            enableBackdropDismiss: true, 
            cssClass: 'primary',
            buttons: buttons
        };

        this.alertCtrl.create(alertOptions).present();
    }

    private showError(errType: string = 'default') {
        let buttons = [
            {
                text: 'OK',
                cssClass: 'secondary',
                handler: () => {
                    // nothing
                }
            }
        ];

        let err;
        switch(errType) {
            case 'logout':
                err = 'Logout error';
                break;

            case 'login':
                err = 'Login error';
                break;

            default:
                err = 'Error';
                break;
        }

        let alertOptions = {
            title: err,
            subtitle: 'There\'s been an error; please try again in a few minutes. If you\'re offline, wait until you have a good network connection!',
            enableBackdropDismiss: true, 
            cssClass: 'primary',
            buttons: buttons
        };

        this.alertCtrl.create(alertOptions).present();
    }

    private closeTimeout() {
        // tell my_journeys to re-load all the tours
        this.traipseData.sendTabMessage('reloadTourData');
        setTimeout(() => {
            this.navCtrl.parent.parent.pop().then(() => {
                console.log('...back to main tabs');
            });
        }, this.dismissTimeout);
    }
}

