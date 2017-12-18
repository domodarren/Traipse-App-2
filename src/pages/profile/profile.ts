import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseData } from '../../traipse-data.service';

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

    constructor(
        private navCtrl: NavController,
        private utils: TraipseUtils,
        private traipseData: TraipseData
    ) {
        this.showAchievements = false;

        this.traipseData.getMyData().then((userData) => {
            this.userData = userData;

            this.points = userData.points;
            this.numberOfTours = userData.tours.length;
            this.numberOfChallenges = userData.challenges.length;
            this.numberOfStops = userData.stops.length;
        });

    }

    //*****************
    updateEmail() {
    }

    //*****************
    changePassword() {
    }

}
