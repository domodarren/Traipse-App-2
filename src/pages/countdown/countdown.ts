import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { InAppBrowser } from '@ionic-native/in-app-browser';

@Component({
	selector: 'page-countdown',
	templateUrl: 'countdown.html'
})

export class CountdownPage {
    pageName: string = "CountdownPage";

    timer: number = 4;
    timerInterval: any;
    sponsorName: string;
    sponsorImage: string;
    sponsorUrl: string;

    constructor(
        public navCtrl: NavController,
        public params: NavParams,
        private iab: InAppBrowser
    ) 
    {
        this.sponsorName = params.get('sponsorName');
        this.sponsorImage = params.get('sponsorImage');
        //TODO: add URL field to higher-level data
        this.sponsorUrl = params.get('sponsorUrl');
	}

    ionViewDidEnter() {
        this.doTimer();
    }

    viewSponsor() {
        if(this.sponsorUrl && this.sponsorUrl.length > 4) {
            this.iab.create(this.sponsorUrl,'_system');
        }
    }

    doTimer() {
        this.timerInterval = setInterval(() => {
            if(this.timer > 0) {
                this.timer--;
            } else {
                clearInterval(this.timerInterval);
                this.navCtrl.pop();
            }
        }, 1000);
    }

    pageDismiss() {
        clearInterval(this.timerInterval);
        this.navCtrl.pop();
    }
}
