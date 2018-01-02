import { Component, ViewChild } from '@angular/core';
import { NavController, LoadingController } from 'ionic-angular';
import { AgmCoreModule, AgmMap } from '@agm/core';
import { AgmJsMarkerClustererModule } from '@agm/js-marker-clusterer';
import { TraipseGeo } from '../../traipse-geo.service';
import { TraipseData } from '../../traipse-data.service';
import { StopDetailPage } from '../stop_detail/stop_detail';
import { Subscription } from 'rxjs/Subscription';

@Component({
    selector: 'page-near_me',
    templateUrl: 'near_me.html'
})

export class NearMe {
    pageName: string = "NearMe";

    lat: number;
    lng: number;

    myLat: number;
    myLng: number;
    myAccuracy: number;

    myZIndex: number = 9999999;
    zoom: number;
    defaultZoom: number = 12;

    locations: Object;
    areaId: number = -1;
    prevAreaId: number = -1;

    stopDetailPage: any;

    geoSub: Subscription;

    incompleteMarker: string = "assets/images/markers/location-incomplete-sm.png";
    completeMarker: string = "assets/images/markers/location-complete-sm.png";

    @ViewChild(AgmMap) map: AgmMap;

    constructor(
        public navCtrl: NavController, 
        public loadingCtrl: LoadingController, 
        private traipseGeo: TraipseGeo, 
        private traipseData: TraipseData,
    ) {
        this.stopDetailPage = StopDetailPage;
        this.zoom = this.defaultZoom;
    }

    ionViewDidLoad() {
        // this observable subscription maintains the current area (we're updated whenever it changes)
        this.traipseData.getCurrentArea().subscribe(area => {
            console.log('near_me got area from observable', area);
            if(area !== null) {
                this.areaId = area['id'];
                if(this.areaId != this.prevAreaId) {
                    this.zoom = this.defaultZoom;
                    this.prevAreaId = this.areaId;
                }
                this.lat = area['lat'];
                this.lng = area['lng'];

                this.traipseData.getLocationsForArea(this.areaId)
                    .then(locations => this.locations = locations);
            } else {
                this.areaId = -1;
            }
        });

        this.traipseData.getTabActivity().subscribe((message) => {
            if(message == 'reloadTourData' && this.areaId > -1) {
                this.traipseData.getLocationsForArea(this.areaId)
                    .then(locations => this.locations = locations);
            }
        });
    }

    ionViewWillEnter() {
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
    }

    ionViewWillLeave() {
        this.geoSub.unsubscribe();
    }

    openLocation(locId: number) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Loading stop'
        });
        loading.present();

        this.navCtrl.parent.parent.push(this.stopDetailPage, {
            stopId: locId
        }).then(() => loading.dismiss());
    }

    getStopMarker(id) {
        let completed = (this.traipseData.getVisitedStops().indexOf(id) != -1);
        
        if(completed) {
            return this.completeMarker;
        } else {
            return this.incompleteMarker;
        }
    }

    mapRefresh() {
        console.log('resize map...');
        this.map.triggerResize(false).then(() => console.log('...done'));
    }

    // no longer used - stops w/o tours should still show on map
    private filterNoTours(locs) {
        for(let i=0; i<locs.length; i++) {
            if(locs[i]['tours'].length == 0) {
                locs.splice(i,1);
            }
        }
        return locs;
    }
}
