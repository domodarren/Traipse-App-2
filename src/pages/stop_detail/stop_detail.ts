import { Component } from '@angular/core';
import { NavController, LoadingController, NavParams, Platform } from 'ionic-angular';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { SocialSharing } from '@ionic-native/social-sharing';
import { AppAvailability } from '@ionic-native/app-availability';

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

    navUrl: string = null;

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
        private social: SocialSharing,
        private appAvail: AppAvailability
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
                    let pList = [];
                    for(let img of stop.gallery_images) {
                        console.log('loading gallery image',img);
                        pList.push(this.utils.loadImgViaCache(img).then((path) => {
                            console.log('-->loaded',path);
                            this.stopGalleryImages.push(path);
                        }));
                    }
                }

                this.getNavUrl().then((url) => {
                    this.navUrl = url;
                    console.log(url);
                });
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
        this.challengeDone = (this.stop.challenges && this.isAnyCorrectChallengeAnswered());

        this.loggedIn = this.traipseUser.isLoggedInSync();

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

    openNav() {
        this.iab.create(this.navUrl, '_system');
    }

    doChallenge() {
        let challengeDataCopy = this.getCorrectUnansweredChallenge();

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

        let correctChallenge = this.getCorrectAnsweredChallenge();
        let answerDetails = this.computeAnswerDetails(correctChallenge);
        let currentView = this.navCtrl.getActive();

        this.navCtrl.push(ModalAnswer, answerDetails)
            .then(() => {
                this.navCtrl.removeView(currentView);
            });
    }

    reportProblem() {
        this.iab.create('mailto:info@traipse.co?subject=Problem with '+this.stop.name+'(id '+this.stopId+')','_system');
    }

    postToTwitter() {
        this.socialShare('twitter');
    }

    postToFacebook() {
        this.socialShare('facebook');
    }

    // picks out the right unanswered challenge
    //
    // returns a *clone* of the challenge data (rather than a ref to the
    // member of this.stop.challenges)
    private getCorrectUnansweredChallenge(): any {
        let doneList = this.traipseData.getSolvedChallenges();
        let outChal: any = null;
        let foundIsPrimary: boolean = false;
        let foundIsOnTour: boolean = false;
        let isOpen = this.utils.isStopOpen(this.stop);

        for(let c of this.stop.challenges) {
            // is this a tour-specific challenge? 
            if(this.isOnTour && this.tourId == c.tour_id) {
                foundIsOnTour = true;

                if(!isOpen && c.interior) {
                    // actually can't match, skip this one and hope there's a non-interior 
                    // tour-specific challenge available
                    continue;
                }
                
                if(doneList.indexOf(c.id) == -1) {
                    outChal = this.cloneData(c);
                    if(isOpen && c.interior) {
                        break; // actually done - this is the most specific option we can get
                    } 
                }
            }

            if(foundIsOnTour) { 
                continue; //skip everything below, but keep searching for a different tour-specific challenge
            }

            // if this is a tour-specific challenge for another tour, skip it
            if(c.tour_id || c.tour_id == 0) {
                continue;
            }

            // can we access this challenge? if not, skip it
            if(!isOpen && c.interior) {
                continue;
            }

            // if it's accessible and not done yet, take the primary challenge - but keep looking
            // in case there's a tour-specific one
            if(c.primary && doneList.indexOf(c.id) == -1) {
                outChal = this.cloneData(c);
                foundIsPrimary = true;
            }

            // otherwise return any secondary unanswered challenge, but keep looking for primaries 
            // and tour-specific challenges (don't break)
            if(!foundIsPrimary && doneList.indexOf(c.id) == -1) {
                outChal = this.cloneData(c);
            }
        }

        return outChal;
    }

    // picks out the right *answered* challenge
    //
    // returns a *clone* of the challenge data (rather than a ref to the
    // member of this.stop.challenges)
    private getCorrectAnsweredChallenge(): any {
        let doneList = this.traipseData.getSolvedChallenges();
        let outChal: any = null;
        let foundIsPrimary: boolean = false;
        let foundIsOnTour: boolean = false;

        for(let c of this.stop.challenges) {
            // is this a tour-specific challenge? takes precedence over all other factors
            if(this.isOnTour && this.tourId == c.tour_id) {
                foundIsOnTour = true;
                if(doneList.indexOf(c.id) != -1) { 
                    outChal = this.cloneData(c);
                    break; //really done, because one of the tour-specific challenges is answered
                } else {
                    if(outChal != null && this.tourId != outChal.tour_id) {
                        outChal = null; //clear this out so we don't accidentally return a non-tour challenge
                    }
                }
            }

            if(foundIsOnTour) { 
                continue; //skip everything below, but keep searching for a different tour-specific challenge -
                          //will prevent us from filling in an answered challenge if none of the answered ones are 
                          //tour specific
            }

            // if this is a tour-specific challenge for another tour, skip it
            if(c.tour_id || c.tour_id == 0) {
                continue;
            }

            // we want the first one that's been answered that's not 
            // tour specific if the above didn't match
            if(!(c.tour_id || c.tour_id == 0) && doneList.indexOf(c.id) != -1 && !foundIsPrimary) {
                outChal = this.cloneData(c);
                if(c.primary) {
                    foundIsPrimary = true;
                }
            }
        }

        return outChal;
    }

    // has the correct challenge for the current context been answered?
    // note, this just uses getCorrectAnsweredChallenge, but criteria may change in future so this
    // function is broken out seperately.
    private isAnyCorrectChallengeAnswered(): boolean {
        return (this.getCorrectAnsweredChallenge() != null);
    }

    // figure out correct nav app URL
    private getNavUrl(): Promise<string> {
        let outUrl: string = null;

        if(this.platform.is('android') || !this.platform.is('cordova')) {
            // this will be opened by Google Maps if it's installed & on a device, otherwise the 
            // user will get a web-based Maps nav view.
            outUrl = 'https://www.google.com/maps/dir/My+Location/' + this.stop.lat.toString() + ',' + this.stop.lng.toString() + '/data=!4m2!4m1!3e2';
            return Promise.resolve(outUrl);
        } else if(this.platform.is('ios')) {
            let gMapsScheme = 'comgooglemaps-x-callback://';
            // pre-set this to the default URL to use if google maps isn't available
            let outUrl = 'maps:daddr=' + this.stop.lat.toString() + ',' + this.stop.lng.toString();

            return this.appAvail.check(gMapsScheme).then((avail) => {
                if(avail) {
                    outUrl = gMapsScheme + '?daddr=' + this.stop.lat.toString() + ',' + this.stop.lng.toString() + '&directionsmode=walking&x-source=Traipse&x-success=go-traipse://?resume=1';
                } 

                return Promise.resolve(outUrl);
            }).catch((err) => {
                console.log('error on gmaps url check:',err);
                return Promise.resolve(outUrl);
            });
        }
    }

    private socialShare(shareType: string) {
        let shareUrl = this.utils.getApiEndpoint()+'/content/location/'+this.stopId;
        let shareMessage = 'Check out '+this.stop.name;
        if(shareType == 'twitter') {
            if(this.stop.twitter) {
                shareMessage = shareMessage + ' ' + this.stop.twitter;
            }
            shareMessage = shareMessage + '! @GoTraipse';
        } else {
            shareMessage = shareMessage + 'on Traipse!';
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
                this.stopId, 
                areaId, 
                null,
                null
            )
                .then((status) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' stop_detail share logged successfully');
                })
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' stop_detail share successful but NO API log!',err);
                });
        };

        console.log('>>> going to share '+shareUrl+' on '+shareType);
        if(shareType == 'facebook') {
            this.social.shareViaFacebook(shareMessage, null, null)
                .then(handleShareResult)
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' stop_detail share error: '+err);
                });
        } else if(shareType == 'twitter') {
            this.social.shareViaTwitter(shareMessage, null, null)
                .then(handleShareResult)
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' stop_detail share error: '+err);
                });
        }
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

        if(this.getCorrectUnansweredChallenge() == null && this.getCorrectAnsweredChallenge() == null) {
            // no (relevant) challenges here, so don't bother with the rest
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
        // sort solutions by ID first - lower IDs should be the correct answer we want displayed
        challenge.solutions.sort((a,b) => {
            if(a.id < b.id) {
                return -1;
            } else if(a.id > b.id) {
                return 1;
            } else {
                return 0;
            }
        });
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

    private cloneData(inData: any): any {
        return JSON.parse(JSON.stringify(inData));
    }

}
