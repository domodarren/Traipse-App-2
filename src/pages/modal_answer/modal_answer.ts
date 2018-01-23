import { Component } from '@angular/core';
import { App, NavController, NavParams, ViewController, LoadingController } from 'ionic-angular';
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
        private navCtrl: NavController,
        private navParams: NavParams,
        private appCtrl: App,
        private loadingCtrl: LoadingController,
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

    postToTwitter() {
        this.socialShare('twitter');
    }
    postToFacebook() {
        this.socialShare('facebook');
    }

    //*****************
    private socialShare(shareType: string) {
        let shareUrl = this.utils.getApiEndpoint()+'/content/';
        let shareMessage = 'I just completed a Traipse ';

        if(this.parameters.stopName) {
            shareMessage = shareMessage + 'challenge at ' +this.parameters.stopName;
            shareUrl += 'location/'+this.parameters.stopId;
        } else {
            shareMessage = shareMessage + 'bonus challenge';
            shareUrl += 'tour/'+this.parameters.tourId;
        }

        if(shareType == 'twitter') {
            shareMessage = shareMessage + "! @TraipseApp";
            if(this.parameters.stopTwitter) {
                shareMessage = shareMessage + ' ' + this.parameters.stopTwitter;
            }
        } else {
            shareMessage = shareMessage + "!";
        }

        shareMessage = shareMessage + "\n" + shareUrl;

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Sharing'
        });
        loading.present();

        let handleShareResult = () => {
            let areaId = this.traipseData.getCurrentAreaId();
            this.traipseData.logSocialShare(
                shareType,
                this.parameters.stopId, 
                areaId, 
                this.parameters.tourId,
                null
            )
                .then((status) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' share logged successfully');
                })
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' share successful but NO API log!',err);
                });
        };


        console.log('>>> going to share '+shareUrl+' on '+shareType);
        
        if(shareType == 'facebook') {
            this.social.shareViaFacebook(shareMessage, null, null)
                .then(handleShareResult)
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' answer share error: '+err);
                });
        } else if(shareType == 'twitter') {
            this.social.shareViaTwitter(shareMessage, null, null)
                .then(handleShareResult)
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' answer share error: '+err);
                });
        }
                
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
