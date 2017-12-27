import { Component } from '@angular/core';
import { NavController, LoadingController, NavParams, Platform } from 'ionic-angular';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { SocialSharing } from '@ionic-native/social-sharing';

import { TraipseData } from '../../traipse-data.service';
import { TraipseGeo } from '../../traipse-geo.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';
import { Subscription } from 'rxjs/Subscription';
import { HaversineService, GeoCoord } from 'ng2-haversine';
import { TourDetailPage } from '../tour_detail/tour_detail';
import { ChallengePage } from '../challenge/challenge';
import { AccountPage } from '../account/account';
import { ModalAnswer } from '../modal_answer/modal_answer';

@Component({
	selector: 'page-stop_detail',
	templateUrl: 'stop_detail.html'
})

export class StopDetailPage {
    pageName: string = "StopDetailPage";

	isOnTour: boolean = false;
	showChallengeButton: boolean = true;
    fromTourDetailPage: boolean = false;
    challengeDone: boolean = false;
    outsideGeofence: boolean = false;

    showShareFB: boolean = false;
    showShareTwitter: boolean = false;

    stopId: number;
    tourId: number;
    stop: any;
    tourName: string;
    stopNumber: number;
    distanceFromStop: number;
    geoFenceDistance: number = 50; //meters

    geoSub: Subscription;

    tourDetailPage: any;
    challengePage: any;
    accountPage: any;

    loggedIn: boolean = false;

    stopImage: string = null;
    stopGalleryImages: Array<string> = [];

    audioTrack: any = null;
    videoId: string = null;

    constructor(
        public navCtrl: NavController,
        public loadingCtrl: LoadingController, 
        public navParams: NavParams,
        public platform: Platform,
        private traipseData: TraipseData,
        private traipseGeo: TraipseGeo,
        private utils: TraipseUtils,
        private traipseUser: TraipseUser,
        private hvService: HaversineService,
        private iab: InAppBrowser,
        private social: SocialSharing
    ) {
        this.tourDetailPage = TourDetailPage;
        this.challengePage = ChallengePage;
        this.accountPage = AccountPage;

        if(typeof navParams.get('stopId') == 'number') {
            this.stopId = navParams.get('stopId');
            this.traipseData.getStop(this.stopId).then(stop => {
                console.log(stop);

                // get tours
                stop = this.enumerateTours(stop);
                this.stop = stop;
                //console.log('stop_detail stop',this.stop);
                this.traipseGeo.getPosition().then(data => this.calcGeoFence(data));

                if(stop['availability']) {
                    console.log(this.utils.formatAvailability(stop['availability']));
                } else {
                    console.log('detected no availability');
                }

                if(stop.audio) {
                    this.audioTrack = {
                        src: stop.audio,
                        preload: 'metadata'
                    };
                }

                if(stop.youtube && stop.youtube.length > 0) {
                    this.videoId = stop.youtube;
                }

                this.utils.loadImgViaCache(this.stop.image).then((path) => this.stopImage = path);
                if(this.stop.gallery_images && this.stop.gallery_images.length > 0) {
                    for(let i=0; i<this.stop.gallery_images.length; i++) {
                        let img = this.stop.gallery_images[i];
                        this.utils.loadImgViaCache(img).then((path) => this.stopGalleryImages[i] = path);
                    }
                }
            });
        } else {
            console.log('didn\'t get a stop id, will cause problems');
        }
        if(typeof navParams.get('tourId') == 'number') {
            this.isOnTour = true;
            this.tourId = navParams.get('tourId');
            this.stopNumber = navParams.get('stopNumber');
            this.tourName = navParams.get('tourName');
        } 
        if(navParams.get('fromTourDetail')) {
            this.fromTourDetailPage = true;
        }
        
        // disable twitter button if twitter sharing isn't available
        this.social.canShareVia(this.utils.getSharingAppName('twitter')).then(() => {
            this.showShareTwitter = true;
        }).catch(() => {
            this.showShareTwitter = (this.platform.is('cordova')) ? false : true;
        });
        
        // disable fb button if fb sharing isn't available
        this.social.canShareVia(this.utils.getSharingAppName('facebook')).then(() => {
            this.showShareFB = true;
        }).catch(() => {
            this.showShareFB = (this.platform.is('cordova')) ? false : true;
        });
	}

    ionViewWillEnter() {
        console.log('monitoring position');
        // start monitoring GPS 
        this.geoSub = this.traipseGeo.watchPosition().subscribe(data => {
            console.log('stop_detail current pos',data);
            this.calcGeoFence(data);
        });

        // has this challenge been done?
        if(this.stop.challenges && this.stop.challenges[0] &&
            this.traipseData.getSolvedChallenges().indexOf(this.stop.challenges[0].id) != -1) {
            this.challengeDone = true;
        }

        this.traipseUser.isLoggedIn().then((status) => {
            this.loggedIn = status;
        });

        //console.log('navctrl index',this.navCtrl.indexOf(this.navCtrl.getActive()));

    }

    ionViewWillLeave() {
        console.log('stop monitoring position');
        // stop monitoring GPS 
        this.geoSub.unsubscribe();
    }

    viewTourDetails(tourId: number) {
        this.navCtrl.push(this.tourDetailPage, {
            id: tourId,
            fromStop: true
        });
    }

    showLogin() {
        this.navCtrl.push(this.accountPage);
    }

    doChallenge() {
        let challengeDataCopy = JSON.parse(JSON.stringify(this.stop.challenges[0]));
        this.navCtrl.push(this.challengePage, {
            challengeData: challengeDataCopy,
            completedImage: (this.stop.completed_image && (this.stop.completed_image.indexOf('missing.png') == -1)) ? this.stop.completed_image : null,
            tourId: this.tourId,
            stopId: this.stopId,
            stopName: this.stop.name,
            stopTwitter: (this.stop.twitter && this.stop.twitter.length > 0) ? this.stop.twitter : null
        });
    }

    showAnswer() {
        if(this.outsideGeofence) return;

        let challengeDataCopy = JSON.parse(JSON.stringify(this.stop.challenges[0]));
        let answerDetails = this.computeAnswerDetails(challengeDataCopy);
        let currentView = this.navCtrl.getActive();

        this.navCtrl.push(ModalAnswer, answerDetails)
            .then(() => {
                this.navCtrl.removeView(currentView);
            });
    }

    reportProblem() {
        this.iab.create('mailto:darren@traipse.co?subject=Problem with '+this.stop.name+'(id '+this.stopId+')','_system');
    }

    postToTwitter() {
        this.socialShare('twitter');
    }

    postToFacebook() {
        this.socialShare('facebook');
    }

    private socialShare(shareType: string) {
        let shareUrl = this.utils.getApiEndpoint()+'/content/location/'+this.stopId;
        let shareMessage = 'Check out '+this.stop.name;
        if(shareType == 'twitter') {
            if(this.stop.twitter) {
                shareMessage = shareMessage + ' ' + this.stop.twitter;
            }
            shareMessage = shareMessage + '! @TraipseApp';
        } else {
            shareMessage = shareMessage + 'on Traipse!';
        }

        shareMessage = shareMessage + "\n" + shareUrl;

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Sharing'
        });
        loading.present();

        console.log('>>> going to share '+shareUrl+' on '+shareType);
        this.social.shareVia(this.utils.getSharingAppName(shareType), shareMessage, null, null)
            .then(() => {
                loading.dismiss();
                let areaId = this.traipseData.getCurrentAreaId();

                this.traipseData.logSocialShare(
                    shareType,
                    this.stopId, 
                    areaId, 
                    null,
                    null
                )
                    .then((status) => {
                        console.log('>>> '+shareType+' stop_detail share logged successfully');
                    })
                    .catch((err) => {
                        console.log('>>> '+shareType+' stop_detail share successful but NO API log!',err);
                    });
            })
            .catch((err) => {
                loading.dismiss();
                console.log('>>> '+shareType+' stop_detail share error: '+err);
            });
    }

    private enumerateTours(loc): Object {
        if(loc['tours']) {
            for(let i=0; i<loc['tours'].length; i++) {
                this.traipseData.getTour(loc['tours'][i]).then(tour => {
                    if(tour) {
                        this.utils.calcSingleTourStatus(tour, this.traipseData).then((tour) => {
                            loc['tours'][i] = tour;
                            // add this too
                            this.utils.calcTourScore(tour, this.traipseData).then((score) => {
                                loc['tours'][i]['score'] = score;
                            });
                        });
                    } 
                });
            }
        }

        return loc;
    }

    private calcGeoFence(pos) {
        console.log('checking geofence for position',pos);
        if(!this.stop) {
            // nothing to do yet
            return;
        }
        if(!(this.stop.challenges && this.stop.challenges.length > 0)) {
            // no challenges here, so don't bother with the rest
            this.showChallengeButton = false;
            return;
        }
        
        // do distance calcs
        let myPosition: GeoCoord = {
            latitude: pos['coords']['latitude'],
            longitude: pos['coords']['longitude']
        };

        let stopPosition: GeoCoord = {
            latitude: this.stop.lat,
            longitude: this.stop.lng
        };

        let dist = this.hvService.getDistanceInMeters(myPosition, stopPosition);
        
        //modify using accuracy info - finds the minimum distance we *could be* if the accuracy
        //is working maximally against us
        this.distanceFromStop = (dist - pos.coords.accuracy > 0) ? dist - pos.coords.accuracy : 0;

        let allowedDistance = (this.stop.geofence && this.stop.geofence > 10) ? this.stop.geofence : this.geoFenceDistance;
        console.log('allowedDistance found:',allowedDistance);
        
        if(this.distanceFromStop <= allowedDistance) {
            this.outsideGeofence = false;
        } else {
            this.outsideGeofence = true;
        }

        console.log('current distance from stop',this.stop.id,this.distanceFromStop,'-->real distance',dist);
    }

    private computeAnswerDetails(challenge: any): any {
        let answer: string;
        for(let i=0;i<challenge.solutions.length;i++) {
            if(challenge.solutions[i].correct) {
                answer = challenge.solutions[i].text;
                break;
            }
        }

        let out = {
            challengeId: challenge.id,
            explanation: challenge.success_text,
            correctAnswer: answer,
            isCorrect: true,
            pointsEarned: null, //nothing to show in this case
            showRating: false,
            stopId: this.stop.id,
            tourId: null,
            stopName: this.stop.name,
            stopTwitter: this.stop.twitter,
            fromStop: true
        }

        return out;
    }

}
