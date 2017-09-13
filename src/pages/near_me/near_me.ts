import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { AgmCoreModule } from '@agm/core';
import { AgmJsMarkerClustererModule } from '@agm/js-marker-clusterer';
import { TraipseGeo } from '../../traipse-geo.service';
import { TraipseData } from '../../traipse-data.service';
import { StopDetailPage } from '../stop_detail/stop_detail';

@Component({
	selector: 'page-near_me',
	templateUrl: 'near_me.html'
})

export class NearMe {
    lat: number;
    lng: number;

    myLat: number;
    myLng: number;
    myZIndex: number = 9999999;

    zoom: number;

    locations: Object;
    areaId: number;

    stopDetailPage: any;

    constructor(
        public navCtrl: NavController, 
        private traipseGeo: TraipseGeo, 
        private traipseData: TraipseData
    ) {
        this.stopDetailPage = StopDetailPage;
        this.zoom = 11;
	}

    ionViewDidLoad() {
        // this observable subscription maintains the current area (we're updated whenever it changes)
        this.traipseData.getCurrentArea().subscribe(area => {
            console.log('got area from observable', area);
            if(area !== null) {
                this.areaId = area['id'];
                this.lat = area['lat'];
                this.lng = area['lng'];

                this.traipseData.getLocationsForArea(this.areaId).then(locations => {
                    this.locations = locations;
                });
            }
        });

        // subscribe to current position updates for the "me" marker
        this.traipseGeo.watchPosition().subscribe(data => {
            this.myLat = data.coords.latitude;
            this.myLng = data.coords.longitude;
        });
    }

    openLocation(locId: number) {
        this.navCtrl.parent.parent.push(this.stopDetailPage, {
            id: locId
        });
    }
}
