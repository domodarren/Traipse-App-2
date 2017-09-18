import { Component } from '@angular/core';
import { App, NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseData } from '../../traipse-data.service';
import { ChallengePage } from '../challenge/challenge';

@Component({
    selector: 'modal-answer',
    templateUrl: 'modal_answer.html'
})

//********************************************
export class ModalAnswer {
    parameters: any;
    showShareFB: boolean = false;
    showShareTwitter: boolean = true;
    challengePage: any;

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams,
        public appCtrl: App,
        private traipseData: TraipseData,
        private utils: TraipseUtils
    ) {
        this.challengePage = ChallengePage;
        this.parameters = navParams.data;
    }

    //*****************
    postToTwitter() {
        
    }

    //*****************
    postToFacebook() {
        console.log('post to facebook');
    }

    //*****************
    viewBonusChallenge() {
        let data = this.traipseData.getCurrentBonusChallenge();
        if(data && data.challenge) {
            this.navCtrl.pop();
            this.navCtrl.push(this.challengePage, {
                isBonus: true,
                tourId: this.parameters.tourId,
                stopId: null,
                challengeData: data.challenge,
                showRating: false,
                stopsSolved: data.completed+1 //we just solved the parent challenge so need to see 1 more hint
                                              //actual tour view will update itself when the user returns there
            });
        } else {
            console.log('problem with bonus challenge data',data);
        }
    }

    //*****************
    rateChallenge() {
        console.log('rate challenge',this.parameters.challengeId);
    }

    //*****************
    dismiss() {
        this.navCtrl.pop();
    }
}
