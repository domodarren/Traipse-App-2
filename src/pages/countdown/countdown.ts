import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';

@Component({
	selector: 'page-countdown',
	templateUrl: 'countdown.html'
})

export class CountdownPage {
    timer: number = 4;
    timerInterval: any;
    sponsorName: string;
    sponsorImage: string;

    constructor(
        public navCtrl: NavController,
        public params: NavParams
    ) 
    {
        this.sponsorName = params.get('sponsorName');
        this.sponsorImage = params.get('sponsorImage');
	}

    ionViewDidEnter() {
        this.doTimer();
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
