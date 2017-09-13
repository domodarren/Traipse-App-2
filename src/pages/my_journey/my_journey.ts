import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TourDetailPage } from '../tour_detail/tour_detail';

@Component({
	selector: 'page-my_journey',
	templateUrl: 'my_journey.html'
})

export class MyJourney {
	tourClass: string;
    tourData: Array<Object> = [];
    showListHeaders: boolean = false;
    showAchievements: boolean = false;
    tourDetailPage: any;

    constructor(
        public navCtrl: NavController, 
        public traipseData: TraipseData,
        public utils: TraipseUtils
    ) {
		this.tourClass = 'secondary';
        this.tourDetailPage = TourDetailPage;

        this.traipseData.getCurrentArea().subscribe(area => {
            console.log('my_journey saw area', area);
            if(area) this.updateTourData(area);
        });
	}

    private updateTourData(area: Object): void {
        this.traipseData.getToursForArea(area['id']).then(tours => {
            this.tourData = tours;
        });
    }

	//*****************
	viewTourDetails(item: Object) {
        // this 'parent.parent' nav controller path will be the
        // root nav controller (since we're in a tab)
        this.navCtrl.parent.parent.push(this.tourDetailPage, {
            id: item['id']
        });
	}

}
