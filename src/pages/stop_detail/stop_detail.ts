import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseGeo } from '../../traipse-geo.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { Subscription } from 'rxjs/Subscription';
import { HaversineService, GeoCoord } from 'ng2-haversine';
import { TourDetailPage } from '../tour_detail/tour_detail';
import { ChallengePage } from '../challenge/challenge';

@Component({
	selector: 'page-stop_detail',
	templateUrl: 'stop_detail.html'
})

export class StopDetailPage {
	isOnTour: boolean = false; //controls whether to show the current tour or a list of tours
	showChallengeButton: boolean = false; //controls whether to show the challenge button or not (not linked to the isOnTour since darren wanted to be able to do a challenge anytime we're on this page)
    fromTourPage: boolean = false;

    stopId: number;
    tourId: number;
    tour: any;
    stop: any;
    distanceFromStop: number;
    geoFenceDistance: number = 250; //meters

    geoSub: Subscription;

    tourDetailPage: any;
    challengePage: any;

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams,
        private traipseData: TraipseData,
        private traipseGeo: TraipseGeo,
        private utils: TraipseUtils,
        private hvService: HaversineService
    ) {
        this.tourDetailPage = TourDetailPage;
        this.challengePage = ChallengePage;

        if(typeof navParams.get('stopId') == 'number') {
            this.stopId = navParams.get('stopId');
            this.traipseData.getLocation(this.stopId).then(location => {
                // get tours
                location = this.enumerateTours(location);
                location = this.removeDoneChallenges(location);
                this.stop = location;
                console.log('stop_detail stop',this.stop);
                this.traipseGeo.getPosition().then(data => this.calcGeoFence(data));
            });
        } else {
            console.log('didn\'t get a stop id, will cause problems');
        }
        if(typeof navParams.get('tourId') == 'number') {
            this.isOnTour = true;
            this.tourId = navParams.get('tourId');
        } 
        if(typeof navParams.get('fromTour')) {
            this.fromTourPage = true;
        }
	}

    ionViewWillEnter() {
        console.log('monitoring position');
        // start monitoring GPS 
        this.geoSub = this.traipseGeo.watchPosition().subscribe(data => {
            console.log('stop_detail current pos',data);
            this.calcGeoFence(data);
        });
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

    doChallenge() {
        let challengeDataCopy = JSON.parse(JSON.stringify(this.stop.challenges[0]));
        this.navCtrl.push(this.challengePage, {
            challengeData: challengeDataCopy
        });
    }

    private enumerateTours(loc): Object {
        if(loc['tours']) {
            for(let i=0; i<loc['tours'].length; i++) {
                this.traipseData.getTour(loc['tours'][i]).then(tour => {
                    loc['tours'][i] = tour;
                });
            }
        }
        return loc;
    }

    private removeDoneChallenges(loc): Object {
        let doneChallenges = this.traipseData.getSolvedChallenges();
        for(let i=0; i<loc['challenges'].length; i++) {
            if(doneChallenges.indexOf(loc['challenges'][i].id) != -1) {
                loc['challenges'].splice(i,1);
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

        let allowedDistance = (!this.stop.geofence) ? this.geoFenceDistance : this.stop.geofence;
        
        if(this.distanceFromStop <= allowedDistance) {
            this.showChallengeButton = true;
        } else {
            this.showChallengeButton = false;
        }

        console.log('current distance from stop',this.stop.id,this.distanceFromStop,'-->real distance',dist);
    }
}
