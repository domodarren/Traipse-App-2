import { Component } from '@angular/core';
import { AlertController, NavParams, NavController, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs/Subscription';

import { TraipseData } from '../../traipse-data.service';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseGeo } from '../../traipse-geo.service';

import { StopDetailPage } from '../stop_detail/stop_detail';
import { ChallengePage } from '../challenge/challenge';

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

    score: number = null;

    myLat: number;
    myLng: number;
    myAccuracy: number;
    myZIndex: number = 9999999;
    incompleteMarker: string = "assets/images/markers/location-incomplete-sm.png";
    completeMarker: string = "assets/images/markers/location-complete-sm.png";
    selectedMarker: string = "assets/images/markers/location-selected-lg.png";

    lat: number;
    lng: number;
    zoom: number;

    geoSub: Subscription;

    stopDetailPage: any;
    challengePage: any;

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
        this.stopDetailPage = StopDetailPage;
        this.challengePage = ChallengePage;
        this.zoom = 15;

        if(typeof navParams.get('id') == 'number') {
            this.tourId = navParams.get('id');
            console.log('tour id',this.tourId);
        } else {
            console.log('no tour ID passed to tour detail...');
            return;
        }

        this.traipseData.getTour(this.tourId).then(tour => {
            console.log('tour data',tour);
            this.tour = tour;

            this.tour['status'] = 'ready';
            this.bonusChallenge = tour['challenge'];
            console.log(this.bonusChallenge);
            this.populateStops();
        });

        this.currentTour = '';

        this.showStopsPulldown = false;

        this.selectedStop = 0;
        //this.completedStops = 4; //not counting bonus
    }

    ionViewWillEnter() {
        this.traipseGeo.getPosition().then(data => {
            console.log('tour screen initial pos',data);
            this.myLat = data['coords']['latitude'];
            this.myLng = data['coords']['longitude'];
            this.myAccuracy = data['coords']['accuracy'];
        });

        // subscribe to current position updates for the "me" marker
        this.geoSub = this.traipseGeo.watchPosition().subscribe(data => {
            console.log('tour screen current pos',data);
            this.myLat = data.coords.latitude;
            this.myLng = data.coords.longitude;
            this.myAccuracy = data.coords.accuracy;
        });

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

        // cache this - might be needed
        this.traipseData.setCurrentBonusChallenge({completed: this.completedStops, challenge: this.bonusChallenge});

        // check for completed bonus challenge
        if(this.traipseData.getSolvedChallenges().indexOf(this.bonusChallenge.id) != -1) {
            this.bonusCompleted = true;
        }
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
            title: 'Really leave the tour?',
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
        if(this.bonusCompleted) return;

        this.navCtrl.push(this.challengePage, {
            challengeData: this.bonusChallenge,
            tourId: this.tourId,
            isBonus: true,
            stopsSolved: this.completedStops
        });
    }

    selectStop(idx) {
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

        if(idx == this.selectedStop && this.showSelected) {
                return this.selectedMarker;
        } else {
            if(this.stops[idx].status == 'completed') {
                return this.completeMarker;
            } else {
                return this.incompleteMarker;
            }
        }
    }

    // will scan through stop list, starting at current+1 and wrapping back to 
    // the beginning, to find the next uncompleted stop. will not update
    // selection if no uncompleted stops are found
    nextStop() {
        let search = true;
        let i = this.selectedStop+1;
        let checked = 0;
        while(search && checked <= this.stops.length) {
            if(this.stops[i].status != 'completed') {
                this.selectStop(i);
                search = false;
            } else if(i < this.stops.length) {
                i++;
            } else {
                i = 0;
            }
            checked++;
        }
    }

    viewStopDetails(idx) {
        this.navCtrl.push(this.stopDetailPage, {
            stopId: this.stops[idx]['id'],
            tourId: this.tourId,
            stopNumber: idx,
            tourName: this.tour.name_clean,
            fromTourDetail: false
        });
    }
    
    populateStops() {
        let that = this;
        let visitedStops = this.traipseData.getVisitedStops();
        let list = [];
        let loaded = 0;
        this.tour['locations'].map(function(locId) {
            that.traipseData.getStop(locId).then(loc => {
                if(loc) {
                    loc['type'] = 'stop';
                    loc['status'] = 'ready';
                    //if(loc['status'] == 'completed') that.completedStops++;
                    if(loaded == 0) {
                        that.lat = loc['lat'];
                        that.lng = loc['lng'];
                        console.log('-->lat:',that.lat,'lng',that.lng);
                    }
                    loaded++;
                    list.push(loc);
                    list.sort((a,b) => {
                        if(a.position < b.position) return -1;
                        if(a.position > b.position) return 1;
                        return 0;
                    });
                }
            });
        });

        this.stops = list;
    }

}
