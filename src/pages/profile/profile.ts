import { Component } from '@angular/core';
import { ModalController, NavController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseData } from '../../traipse-data.service';
import { ModalAccountUpdate } from '../modal_account_update/modal_account_update';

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
        private modalCtrl: ModalController
    ) {
        this.showAchievements = false;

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
        this.modalCtrl.create(ModalAccountUpdate, {
            email: this.email,
            name: this.name,
            formType: 'email'
        }).present();
    }

    //*****************
    changePassword() {
        this.modalCtrl.create(ModalAccountUpdate, {
            formType: 'password'
        }).present();
    }

}
