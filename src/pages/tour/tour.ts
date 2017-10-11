import { Component, ViewChild } from '@angular/core';
import { AlertController, NavParams, NavController, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs/Subscription';

import { TraipseData } from '../../traipse-data.service';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseGeo } from '../../traipse-geo.service';

import { StopDetailPage } from '../stop_detail/stop_detail';
import { ChallengePage } from '../challenge/challenge';
import { CountdownPage } from '../countdown/countdown';
import { ModalAnswer } from '../modal_answer/modal_answer';

import { AgmMap } from '@agm/core';

@Component({
    selector: 'page-tour',
    templateUrl: 'tour.html'
})

export class TourPage {
    currentTour: any;
    tourId: number;

    tour: any;
    locations: Array<any>;

    showSelected: boolean = false;
    showStopsPulldown: boolean = false;
    selectedStop: number;
    completedStops: number = 0;

    stops: any;
    bonusChallenge: any;
    bonusCompleted: boolean = false;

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

    //stopDetailPage: any;
    //challengePage: any;

    @ViewChild(AgmMap) map: AgmMap;

    constructor(
        public navCtrl: NavController,
        public alertCtrl: AlertController,
        public navParams: NavParams,
        public traipseData: TraipseData,
        public traipseUser: TraipseUser,
        public traipseGeo: TraipseGeo,
        public utils: TraipseUtils,
        public platform: Platform
    ) {
        //this.stopDetailPage = StopDetailPage;
        //this.challengePage = ChallengePage;
        this.zoom = 15;

        if(typeof navParams.get('id') == 'number') {
            this.tourId = navParams.get('id');
            console.log('tour id',this.tourId);
        } else {
            console.log('no tour ID passed to tour detail...');
            return;
        }

        this.traipseData.getTour(this.tourId).then(tour => {
            //console.log('tour data',tour);
            this.tour = tour;

            this.tour['status'] = 'ready';
            this.bonusChallenge = tour['challenge'];
            //console.log(this.bonusChallenge);
            this.populateStops();
        });

        this.currentTour = '';

        this.showStopsPulldown = false;

        this.selectedStop = 0;
    }

    ionViewWillEnter() {
        // show the sponsor countdown page, if relevant
        if(!this.sponsorShown && this.tour['sponsor_name'] && this.tour['sponsor_image']) {
            this.sponsorShown = true;
            this.navCtrl.push(CountdownPage, {
                sponsorName: this.tour['sponsor_name'],
                sponsorImage: this.tour['sponsor_image']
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

        // cache this - might be needed
        this.traipseData.setCurrentBonusChallenge({completed: this.completedStops, challenge: this.bonusChallenge});

        // check for completed bonus challenge
        if(this.traipseData.getSolvedChallenges().indexOf(this.bonusChallenge.id) != -1) {
            this.bonusCompleted = true;
        }
    }

    ionViewDidEnter() {
        // updated completed stops count
        let completed = 0;
        let myStops = this.stops.map((s) => s.id);
        this.traipseData.getVisitedStops().map((stop) => {
            if(myStops.indexOf(stop) != -1) {
                completed++;
                this.getStopById(stop)['status'] = 'completed';
            }
        });
        this.completedStops = completed;
        console.log('calc completed stops:',this.completedStops);

        setTimeout(() => {
            this.calculateScore();
            console.log('calc score:',this.score);
        }, 500);
    }

    confirmClose() {
        let buttons = [
            {
                text: 'Yes',
                cssClass: 'secondary',
                handler: () => {
                    this.navCtrl.pop();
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

    toggleStopList() {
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
        let search = true;
        let i = this.selectedStop+1;
        let checked = 0;
        while(search && checked <= this.stops.length) {
            if(!this.stops[i]) continue;
            if(this.stops[i].status != 'completed') {
                this.selectStop(i);
                search = false;
            } else if(i < this.stops.length-1) {
                i++;
            } else {
                i = 0;
            }
            checked++;
        }
    }

    viewStopDetails(idx) {
        this.navCtrl.push(StopDetailPage, {
            stopId: this.stops[idx]['id'],
            tourId: this.tourId,
            stopNumber: idx,
            tourName: this.tour.name_clean,
            fromTourDetail: false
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
                }
            });
        });

        this.stops = list;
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

    private calculateScore() {
        try {
            let visitedStops = this.traipseData.getVisitedStops();
            let solvedChallenges = this.traipseData.getSolvedChallenges();
            let usedHints = this.traipseData.getUsedHints();
    
            let visitedChallenges = [];
    
            let score = 0;
    
            for(let i=0; i<this.tour['locations'].length; i++) {
                if(visitedStops.indexOf(this.tour['locations'][i]) != -1) {
                    let stop = this.getStopById(this.tour['locations'][i]);
                    if(stop && stop['challenges'] && stop['challenges'][0]) {
                        visitedChallenges.push([stop['challenges'][0]['id'], stop['challenges'][0]['difficulty'], stop['challenges'][0]['hints']]);
                    }
                }
            }
    
            for(let i=0; i<visitedChallenges.length; i++) {
                let c = visitedChallenges[i];
                if(solvedChallenges.indexOf(c[0]) != -1) {
                    let thisScore = 2*c[1];
                    if(c[2] && c[2].length > 0) {
                        for(let j=0; j<c[2].length; j++) {
                            if(usedHints.indexOf(c[2][j]) != -1) {
                                thisScore = thisScore-2;
                            }
                        }
                    }
    
                    score = score+thisScore;
                }
            }
    
            if(solvedChallenges.indexOf(this.bonusChallenge.id) != -1) {
                score = score+25;
            }
    
            this.score = score;
        } catch(e) {
            console.log('error calculating score!',e);
            this.score = -999;
        }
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
