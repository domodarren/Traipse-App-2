import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'page-tour_detail',
	templateUrl: 'tour_detail.html'
})

export class TourDetailPage {
    tourId: number;
    tour: Object = null;
    locations: Array<Object> = null;

    constructor(
        public navCtrl: NavController, 
        public navParams: NavParams,
        public traipseData: TraipseData, 
        public utils: TraipseUtils
    ) {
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
            this.populateLocations();

            console.log(this.locations);
        });
	}

    // check out the nice (terrible?) use of Array.map()
    populateLocations() {
        let that = this;
        let list = [];
        let discard = this.tour['locations'].map(function(locId) {
            that.traipseData.getLocation(locId).then(loc => {
                if(loc) {
                    list.push(loc)
                }
            });
        });

        this.locations = list;
    }
    

}
