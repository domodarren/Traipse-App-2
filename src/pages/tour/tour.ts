import { Component } from '@angular/core';
import { NavParams, NavController, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs/Subscription';

import { TraipseData } from '../../traipse-data.service';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseGeo } from '../../traipse-geo.service';

import { StopDetailPage } from '../stop_detail/stop_detail';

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

    score: number = null;

    myLat: number;
    myLng: number;
    myAccuracy: number;
    myZIndex: number = 9999999;
    incompleteMarker: string = "assets/images/markers/location-incomplete-sm.png";
    completeMarker: string = "assets/images/markers/location-complete-sm.png";
    incompleteSelMarker: string = "assets/images/markers/location-incomplete-lg.png";
    completeSelMarker: string = "assets/images/markers/location-complete-lg.png";

    lat: number;
    lng: number;
    zoom: number;

    geoSub: Subscription;

    stopDetailPage: any;

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams,
        public traipseData: TraipseData,
        public traipseUser: TraipseUser,
        public traipseGeo: TraipseGeo,
        public utils: TraipseUtils,
        public platform: Platform
    ) {
        this.stopDetailPage = StopDetailPage;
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
            this.populateStops();

            // pull lat/lng from first stop
            this.traipseData.getLocation(tour['locations'][0]).then(loc => {
                this.lat = loc['lat'];
                this.lng = loc['lng'];
                console.log('-->lat:',this.lat,'lng',this.lng);
            });

            console.log(this.stops);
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
    }

    ionViewWillLeave() {
        this.geoSub.unsubscribe();
    }

    toggleStopList() {
        this.showStopsPulldown = !this.showStopsPulldown;
    }

    selectStop(idx) {
        this.selectedStop = idx;
        this.showStopsPulldown = false;
        this.showSelected = true;

        console.log('selected',this.selectedStop);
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

    getStopMarker(id) {
        // get the index of this stop
        let idx: number;
        for(let i=0; i<this.stops.length; i++) {
            if(this.stops[i].id == id) {
                idx = i;
                break;
            }
        }

        if(this.stops[idx].status == 'completed') {
            if(idx == this.selectedStop && this.showSelected) {
                return this.completeSelMarker;
            } else {
                return this.completeMarker;
            }
        } else {
            if(idx == this.selectedStop && this.showSelected) {
                return this.incompleteSelMarker;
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
        this.tour['locations'].map(function(locId) {
            that.traipseData.getLocation(locId).then(loc => {
                if(loc) {
                    loc['type'] = 'stop';
                    loc['status'] = (visitedStops.indexOf(loc['id']) == -1) ? 'ready' : 'completed';
                    if(loc['status'] == 'completed') that.completedStops++;
                    list.push(loc)
                }
            });
        });

        this.stops = list;
    }

}
