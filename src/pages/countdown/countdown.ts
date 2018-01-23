import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'page-countdown',
	templateUrl: 'countdown.html'
})

export class CountdownPage {
    pageName: string = "CountdownPage";

    timer: number = 4;
    timerInterval: any;
    sponsorName: string;
    sponsorText: string;
    sponsorImage: string = null;
    sponsorUrl: string;

    constructor(
        public navCtrl: NavController,
        public params: NavParams,
        private iab: InAppBrowser,
        private utils: TraipseUtils
    ) 
    {
        this.sponsorName = params.get('sponsorName');
        this.sponsorText = params.get('sponsorText');
        this.sponsorUrl = params.get('sponsorUrl');

        let img = params.get('sponsorImage');
        if(img) {
            this.utils.loadImgViaCache(img).then((path) => this.sponsorImage = path);
        }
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
