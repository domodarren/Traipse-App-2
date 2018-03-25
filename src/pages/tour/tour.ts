import { Component, ViewChild } from '@angular/core';
import { AlertController, NavParams, NavController, Platform, LoadingController, ModalController } from 'ionic-angular';
import { Subscription } from 'rxjs/Subscription';
import { SocialSharing } from '@ionic-native/social-sharing';

import { TraipseData } from '../../traipse-data.service';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseGeo } from '../../traipse-geo.service';

import { StopDetailPage } from '../stop_detail/stop_detail';
import { ChallengePage } from '../challenge/challenge';
import { CountdownPage } from '../countdown/countdown';
import { ModalAnswer } from '../modal_answer/modal_answer';
import { ModalCertificate } from '../modal_certificate/modal_certificate';

import { AgmMap } from '@agm/core';

@Component({
    selector: 'page-tour',
    templateUrl: 'tour.html'
})

export class TourPage {
    pageName: string = "TourPage";

    currentTour: any;
    tourId: number;
    isCustomTour: boolean = false;

    tour: any;
    locations: Array<any>;

    showShareFB: boolean = false;
    showShareTwitter: boolean = false;

    showSelected: boolean = false;
    showStopsPulldown: boolean = false;
    forceStopsOpen: boolean = false;
    selectedStop: number;
    completedStops: number = 0;

    stops: any;
    bonusChallenge: any;
    bonusCompleted: boolean = false;
    allChallenges: any;

    alreadyFinished: boolean = false; //was this finished *before* we opened the tour?

    score: number = 0;

    myLat: number;
    myLng: number;
    myAccuracy: number;
    myZIndex: number = 9999999;
    //incompleteMarker: string = "assets/images/markers/location-incomplete-sm.png";
    //completeMarker: string = "assets/images/markers/location-complete-sm.png";
    //selectedMarker: string = "assets/images/markers/location-selected-lg.png";
    incompleteMarkerPath: string = "assets/images/markers/location-incomplete-numbered/";
    completeMarkerPath: string = "assets/images/markers/location-complete-numbered/";
    selectedMarkerPath: string = "assets/images/markers/location-selected-numbered/";

    selectedStopLat: number;
    selectedStopLng: number;

    lat: number;
    lng: number;
    zoom: number;

    geoSub: Subscription;

    sponsorShown: boolean = false;

    @ViewChild(AgmMap) map: AgmMap;

    constructor(
        private navCtrl: NavController,
        private alertCtrl: AlertController,
        private modalCtrl: ModalController,
        private navParams: NavParams,
        private traipseData: TraipseData,
        private traipseUser: TraipseUser,
        private traipseGeo: TraipseGeo,
        private utils: TraipseUtils,
        private platform: Platform,
        private social: SocialSharing,
        private loadingCtrl: LoadingController
    ) {
        this.zoom = 15;

        if(typeof navParams.get('id') == 'number') {
            this.tourId = navParams.get('id');
            this.isCustomTour = false;
            console.log('tour id',this.tourId);
        } else if(typeof navParams.get('customId') == 'number') {
            this.isCustomTour = true;
            this.tourId = navParams.get('customId');
        } else {
            console.log('no tour ID passed to tour detail...');
            return;
        }

        if(this.navParams.get('suppressCompleted')) {
            this.alreadyFinished = true;
        }

        this.fetchTour().then((tour) => {
            //console.log('tour data',tour);
            this.tour = tour;

            this.tour['status'] = 'ready';
            if(this.isCustomTour) {
                this.tour['name_clean'] = this.tour['name'];
            }
            this.bonusChallenge = tour['challenge'];
            //console.log(this.bonusChallenge);
            this.populateStops();
        });

        this.currentTour = '';

        this.showStopsPulldown = false;

        this.selectedStop = 0;
        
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
        // show the sponsor countdown page, if relevant
        if(!this.sponsorShown && this.tour['sponsor_name'] && this.tour['sponsor_splash_image']) {
            this.sponsorShown = true;
            this.navCtrl.push(CountdownPage, {
                sponsorName: this.tour['sponsor_name'],
                sponsorText: this.tour['sponsor_text'],
                sponsorImage: this.tour['sponsor_splash_image'],
                sponsorUrl: this.tour['sponsor_url']
            });
        }
        
        this.traipseGeo.getPosition().then(data => {
            this.myLat = data['coords']['latitude'];
            this.myLng = data['coords']['longitude'];
            this.myAccuracy = data['coords']['accuracy'];
        });

        // subscribe to current position updates for the "me" marker
        this.geoSub = this.traipseGeo.watchPosition().subscribe(data => {
            this.myLat = data.coords.latitude;
            this.myLng = data.coords.longitude;
            this.myAccuracy = data.coords.accuracy;
        });

        // check for completed bonus challenge
        if(this.traipseData.getSolvedChallenges().indexOf(this.bonusChallenge.id) != -1) {
            this.bonusCompleted = true;
        }

        // save "I'm in a tour" thing in local storage
        this.traipseData.setCurrentTour(this.tourId, new Date().getTime(), this.isCustomTour);
    }

    ionViewDidEnter() {
        // updated completed stops count
        this.utils.calcSingleTourStatus(this.tour, this.traipseData).then((updatedTour) => {
            this.completedStops = updatedTour.solvedCount;
            this.allChallenges = updatedTour.challengeList;

            let solvedList = this.traipseData.getSolvedChallenges();
            for(let chal of updatedTour.challengeList) {
                if(solvedList.indexOf(chal.id) != -1) {
                    this.getStopById(chal.stopId).status = 'completed';
                }
            }

            // cache this - will be needed 
            // needs to be done here so that this.completedStops will be right
            this.traipseData.setCurrentBonusChallenge({completed: this.completedStops, challenge: this.bonusChallenge});

            setTimeout(() => {
                this.utils.calcTourScore(updatedTour, this.traipseData).then((score) => {
                    this.score = score;

                    if(this.completedStops == this.stops.length && this.bonusCompleted && !this.alreadyFinished) {
                        this.showCompleted();
                        // if we're completed, remove the data that would make the user auto re-enter this 
                        // tour after app restart (even if they didn't explicitly leave the tour)
                        this.traipseData.clearCurrentTour();
                    }
                });

                if(this.completedStops == this.stops.length && !this.bonusCompleted) {
                    this.showStopsPulldown = true;
                    this.forceStopsOpen = true;
                }
            }, 500);
        });
    }

    ionViewDidLeave() {
        // make sure the completed page won't pop up again when we return, if we should have already shown it
        if(this.completedStops == this.stops.length && this.bonusCompleted) {
            this.alreadyFinished = true;
        }
    }

    showCompleted() {
        let completedTours = this.traipseData.getCompletedTours();
        let numCompleted = completedTours.length;
        if(completedTours.indexOf(this.tourId) == -1) {
            numCompleted++; //in case I haven't been added to the list yet
        }
        console.log('completed tours',numCompleted,completedTours);
        let completedModal = this.modalCtrl.create(ModalCertificate, {
            score: this.score,
            numberOfStops: this.completedStops,
            tourName: this.tour.name_clean,
            tourCount: numCompleted
        });
        completedModal.onDidDismiss((data) => {
            if(data.share && data.share == 'twitter') {
                this.postToTwitterFinished();
            } else if(data.share && data.share == 'fb') {
                this.postToFacebookFinished();
            }
        });
        completedModal.present();
    }

    confirmClose() {
        if(this.completedStops == this.stops.length && this.bonusCompleted) {
            // tour is finished, so actually just close immediately
            this.traipseData.clearCurrentTour();
            this.navCtrl.pop();
            if(!this.alreadyFinished) { 
                setTimeout(() => { //get this off the main thread so the page will close...
                    this.traipseData.sendTabMessage('reloadTourData');
                }, 350);
            }
            return;
        }

        let buttons = [
            {
                text: 'Yes',
                cssClass: 'secondary',
                handler: () => {
                    this.traipseData.clearCurrentTour();
                    this.navCtrl.pop();
                    setTimeout(() => { //get this off the main thread so the page will close...
                        this.traipseData.sendTabMessage('reloadTourData');
                    }, 350);
                }
            },
            {
                text: 'No',
                cssClass: 'grey',
                role: 'cancel',
                handler: () => {
                    // don't do anything
                }
            }
        ];

        var alertOptions = {
            title: 'Pause this tour?',
            enableBackdropDismiss: true, 
            cssClass: 'primary',
            buttons: buttons
        };

        this.alertCtrl.create(alertOptions).present();
    }

    ionViewWillLeave() {
        this.geoSub.unsubscribe();
    }

    // used to get the right tour data - custom or regular tour
    private fetchTour(): Promise<any> {
        return new Promise((resolve,reject) => {
            if(this.isCustomTour) {
                this.traipseData.getCustomTraipse(this.tourId).then((tour) => resolve(tour));
            } else {
                this.traipseData.getTour(this.tourId).then((tour) => resolve(tour));
            }
        });
    }

    toggleStopList() {
        if(this.forceStopsOpen) return;
        this.showStopsPulldown = !this.showStopsPulldown;
    }

    openBonus() {
        if(this.completedStops == 0) return;
        if(this.bonusCompleted) {
            this.showBonusAnswer();
            return;
        }

        this.navCtrl.push(ChallengePage, {
            challengeData: this.bonusChallenge,
            tourId: this.tourId,
            isBonus: true,
            stopsSolved: this.completedStops
        });
    }

    selectStop(idx) {
        if(this.selectedStop == idx && this.showSelected) {
            // already selected, so show the detail page
            this.viewStopDetails(idx);
            return;
        }

        this.selectedStopLat = this.stops[idx].lat;
        this.selectedStopLng = this.stops[idx].lng;

        this.selectedStop = idx;
        this.showStopsPulldown = false;
        this.showSelected = true;

        this.lat = this.stops[idx].lat;
        this.lng = this.stops[idx].lng;
    }

    closeSelected() {
        this.showSelected = false;
    }

    selectStopById(id) {
        for(let i=0; i<this.stops.length; i++) {
            if(this.stops[i].id == id) {
                this.selectStop(i);
                break;
            }
        }
    }

    private getStopById(id) {
        for(let i=0; i<this.stops.length; i++) {
            if(this.stops[i].id == id) {
                return this.stops[i];
            }
        }
    }

    getStopMarker(id) {
        // get the index of this stop
        let idx: number;
        for(let i=0; i<this.stops.length; i++) {
            if(this.stops[i].id == id) {
                idx = i;
                break;
            }
        }

        let markerNum: string = (idx+1).toString() + ".png";

        if(idx == this.selectedStop && this.showSelected) {
            //return this.selectedMarkerPath + markerNum;
            return ''; //should make the selected marker disappear in favor of the non-clustered version
        } else {
            if(this.stops[idx].status == 'completed') {
                return this.completeMarkerPath + markerNum;
            } else {
                return this.incompleteMarkerPath + markerNum;
            }
        }
    }

    getSelectedMarker() {
        let markerNum: string = (this.selectedStop+1).toString() + ".png";
        return this.selectedMarkerPath + markerNum;
    }

    // will scan through stop list, starting at current+1 and wrapping back to 
    // the beginning, to find the next uncompleted stop. will not update
    // selection if no uncompleted stops are found
    nextStop() {
        let i = this.selectedStop+1;
        let checked = 0;

        while(checked <= this.stops.length) {
            checked++;
            if(!this.stops[i]) {
                i++;
                continue;
            }
            if(this.stops[i].status != 'completed') {
                this.selectStop(i);
                break;
            } else if(i < this.stops.length-1) {
                i++;
            } else {
                i = 0;
            }
        }
    }

    viewStopDetails(idx) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Loading'
        });
        loading.present()
            .then(() => {
                this.navCtrl.push(StopDetailPage, {
                    stopId: this.stops[idx]['id'],
                    tourId: this.tourId,
                    stopNumber: idx,
                    tourName: this.tour.name_clean,
                    fromTourDetail: false
                });
            })
            .then(() => {
                loading.dismiss();
            });
    }
    
    populateStops() {
        let list = [];
        let loaded = 0;
        this.tour['locations'].map((locId) => {
            this.traipseData.getStop(locId).then(loc => {
                if(loc) {
                    loc['type'] = 'stop';
                    loc['status'] = 'ready';
                    if(loaded == 0) {
                        this.lat = loc['lat'];
                        this.lng = loc['lng'];
                        console.log('-->lat:',this.lat,'lng',this.lng);
                    }
                    loaded++;
                    list.push(loc);
                    this.cacheImages(loc).then(() => console.log('...cached images for',locId));
                }
            });
        });

        this.stops = list;
    }

    // social-sharing functions
    postToTwitter() {
        this.socialShare('twitter');
    }

    postToFacebook() {
        this.socialShare('facebook');
    }

    postToTwitterFinished() {
        this.socialShare('twitter', 'I just finished the '+this.tour.name+' Traipse tour!');
    }
    postToFacebookFinished() {
        this.socialShare('facebook', 'I just finished the '+this.tour.name+' Traipse tour!');
    }

    private socialShare(shareType: string, shareMessage: string = null) {
        let shareUrl = this.utils.getApiEndpoint()+'/content/tour/'+this.tourId;

        if(shareMessage == null) {
            shareMessage = 'I\'m working on this Traipse tour: '+this.tour.name;
        }
            
        if(shareType == 'twitter') {
            shareMessage = shareMessage + ' @GoTraipse';
        } 

        shareMessage = shareMessage + "\n" + shareUrl;

        console.log(shareMessage);

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Sharing'
        });
        loading.present();

        let handleShareResult = () => {
            this.traipseData.logSocialShare(
                shareType,
                null,
                null, 
                this.tourId,
                null
            )
                .then((status) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' tour_detail share logged successfully');
                })
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' tour_detail share successful but NO API log!',err);
                });
        };

        console.log('>>> going to share '+shareUrl+' on '+shareType);
        if(shareType == 'facebook') {
            this.social.shareViaFacebook(shareMessage, null, null)
                .then(handleShareResult)
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' tour_detail share error: '+err);
                });
        } else if(shareType == 'twitter') {
            this.social.shareViaTwitter(shareMessage, null, null)
                .then(handleShareResult)
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' tour_detail share error: '+err);
                });
        }
    }

    // preloads the cache with all images from the passed-in location 
    private cacheImages(stop: any): Promise<any> {
        return new Promise((resolve,reject) => {
            if(!this.platform.is('ios') && !this.platform.is('android')) {
                resolve();
                return;
            }

            if(stop.image) {
                this.utils.loadImgViaCache(stop.image);
            }

            if(stop.completed_image) {
                this.utils.loadImgViaCache(stop.completed_image);
            }

            if(stop.gallery_images && stop.gallery_images.length > 0) {
                for(let img of stop.gallery_images) {
                    this.utils.loadImgViaCache(img);
                }
            }

            for(let challenge of stop.challenges) {
                if(challenge.images) {
                    for(let img of challenge.images) {
                        this.utils.loadImgViaCache(img);
                    }
                }
            }

            resolve();
        });
    }

    mapRefresh() {
        console.log('resize map...');
        this.map.triggerResize(false).then(() => console.log('...done'));
    }

    showBonusAnswer() {
        let challengeDataCopy = JSON.parse(JSON.stringify(this.bonusChallenge));
        let answerDetails = this.computeAnswerDetails(challengeDataCopy);
        this.navCtrl.push(ModalAnswer, answerDetails);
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
            stopId: null,
            tourId: this.tour.id,
            stopName: this.tour.name,
            stopTwitter: null,
            fromStop: false
        }

        return out;
    }
}
