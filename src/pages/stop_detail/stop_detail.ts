import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'page-stop_detail',
	templateUrl: 'stop_detail.html'
})

export class StopDetailPage {
	isOnTour: boolean = false; //controls whether to show the current tour or a list of tours
	showChallengeButton: boolean = false; //controls whether to show the challenge button or not (not linked to the isOnTour since darren wanted to be able to do a challenge anytime we're on this page)

    stopId: number;
    tourId: number;
    tour: Object;
    stop: Object;

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams,
        public traipseData: TraipseData,
        public utils: TraipseUtils
    ) {
        if(typeof navParams.get('stopId') == 'number') {
            this.stopId = navParams.get('stopId');
        } else {
            console.log('didn\'t get a stop id, will cause problems');
        }
        if(typeof navParams.get('tourId') == 'number') {
            this.isOnTour = true;
            this.tourId = navParams.get('tourId');
        } 
	}

    ionViewWillEnter() {

    }

}
