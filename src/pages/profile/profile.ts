import { Component } from '@angular/core';
import { ModalController, NavController, LoadingController, AlertController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseData } from '../../traipse-data.service';
import { ModalAccountUpdate } from '../modal_account_update/modal_account_update';
import { Facebook, FacebookLoginResponse } from '@ionic-native/facebook';
import { GooglePlus } from '@ionic-native/google-plus';

@Component({
    selector: 'page-profile',
    templateUrl: 'profile.html',
})

//********************************************
export class ProfilePage {
    pageName: string = "ProfilePage";

    showAchievements: boolean = false;

    userData: any;

    numberOfChallenges: number = 0;
    numberOfStops: number = 0;
    numberOfTours: number = 0;
    points: number = 0;
    leaderboardPosition: number = 0;

    email: string = null;
    name: string = null;

    constructor(
        private navCtrl: NavController,
        private utils: TraipseUtils,
        private traipseData: TraipseData,
        private traipseUser: TraipseUser,
        private modalCtrl: ModalController,
        private loadingCtrl: LoadingController,
        private alertCtrl: AlertController,
        private fb: Facebook,
        private gPlus: GooglePlus
    ) {
        this.showAchievements = false;
    }

    ionViewWillEnter() {
        this.traipseData.getMyData().then((userData) => {
            this.userData = userData;

            this.points = userData.points;
            this.numberOfTours = userData.tours.length;
            this.numberOfChallenges = userData.challenges.length;
            this.numberOfStops = userData.stops.length;
        });

        this.email = this.traipseUser.getEmail();
        this.name = this.traipseUser.getName();
    }

    //*****************
    updateEmail() {
        let emailModal = this.modalCtrl.create(ModalAccountUpdate, {
            email: this.email,
            name: this.name,
            formType: 'email'
        });
        emailModal.onDidDismiss(() => {
            this.ionViewWillEnter();
        });
        emailModal.present();
    }

    //*****************
    changePassword() {
        let passModal = this.modalCtrl.create(ModalAccountUpdate, {
            formType: 'password'
        });
        passModal.onDidDismiss(() => {
            this.ionViewWillEnter();
        });
        passModal.present();
    }

    logout(force: boolean = false) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Logging out'
        });
        loading.present();

        this.traipseData.logoutData(force)
            .then(() => {
                this.traipseUser.logout().then(() => {
                    console.log('logged out')
                    this.navCtrl.pop();
                    this.traipseData.hasLoggedOut().then(() => loading.dismiss());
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

}
