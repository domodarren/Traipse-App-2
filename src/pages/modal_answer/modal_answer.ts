import { Component } from '@angular/core';
import { App, NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseData } from '../../traipse-data.service';
import { ChallengePage } from '../challenge/challenge';
import { SocialSharing } from '@ionic-native/social-sharing';

@Component({
    selector: 'modal-answer',
    templateUrl: 'modal_answer.html'
})

//********************************************
export class ModalAnswer {
    pageName: string = "ModalAnswer";

    parameters: any;
    showShareFB: boolean = false;
    showShareTwitter: boolean = true;
    challengePage: any;

    completedImage: string = null;

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams,
        public appCtrl: App,
        private traipseData: TraipseData,
        private utils: TraipseUtils,
        private social: SocialSharing
    ) {
        this.challengePage = ChallengePage;
        this.parameters = navParams.data;

        if(this.parameters.completedImage) {
            this.utils.loadImgViaCache(this.parameters.completedImage).then((path) => this.completedImage = path);
        }

        // disable twitter button if twitter sharing isn't available
        this.social.canShareVia('twitter').then(() => {
            this.showShareTwitter = true;
        }).catch(() => {
            this.showShareTwitter = false;
        });
        
        // disable fb button if fb sharing isn't available
        this.social.canShareVia('facebook').then(() => {
            this.showShareFB = true;
        }).catch(() => {
            this.showShareFB = false;
        });
    }

    //*****************
    postToTwitter() {
        let shareUrl = 'https://content.traipse.co/content/';
        let shareMessage = 'I just completed a Traipse ';
        if(this.parameters.stopName) {
            shareMessage = shareMessage + 'challenge at ' +this.parameters.stopName;
            shareUrl += 'location/'+this.parameters.stopId;
        } else {
            shareMessage = shareMessage + 'bonus challenge';
            shareUrl += 'tour/'+this.parameters.tourId;
        }
        shareMessage = shareMessage + "! @TraipseApp";
        if(this.parameters.stopTwitter) {
            shareMessage = shareMessage + ' ' + this.parameters.stopTwitter;
        }

        this.social.shareViaTwitter(shareMessage, null, shareUrl)
            .then(() => {
                let areaId = this.traipseData.getCurrentAreaId();
                this.traipseData.logSocialShare(
                    'twitter', 
                    this.parameters.stopId, 
                    areaId, 
                    this.parameters.tourId,
                    null
                )
                    .then((status) => {
                        console.log('>>> twitter modal_answer share logged successfully');
                    })
                    .catch((err) => {
                        console.log('>>> twitter modal_answer share successful but NO API log!',err);
                    });
            })
            .catch((err) => {
                console.log('twitter share error: '+err);
            });
    }

    //*****************
    postToFacebook() {
        //console.log('post to facebook');
        let shareUrl = 'https://content.traipse.co/content/';
        let shareMessage = 'I just completed a Traipse ';

        if(this.parameters.stopName) {
            shareMessage = shareMessage + 'challenge at ' +this.parameters.stopName;
            shareUrl += 'location/'+this.parameters.stopId;
        } else {
            shareMessage = shareMessage + 'bonus challenge';
            shareUrl += 'tour/'+this.parameters.tourId;
        }
        shareMessage = shareMessage + "!";

        // image is null, but the opengraph tags on the content page should result in something reasonablee
        // showing up 
        this.social.shareViaFacebook(shareMessage, null, shareUrl)
            .then(() => {
                let areaId = this.traipseData.getCurrentAreaId();
                this.traipseData.logSocialShare(
                    'facebook', 
                    this.parameters.stopId, 
                    areaId, 
                    this.parameters.tourId,
                    null
                )
                    .then((status) => {
                        console.log('>>> facebook share logged successfully');
                    })
                    .catch((err) => {
                        console.log('>>> facebook share successful but NO API log!',err);
                    });
            })
            .catch((err) => {
                console.log('facebook share error: '+err);
            });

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
