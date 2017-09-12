import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

//tab content
import { MyJourney } from '../my_journey/my_journey_design';
import { NearMe } from '../near_me/near_me_design';

@Component({
	selector: 'page-home',
	templateUrl: 'home.html',
})

//********************************************
export class HomePage {
	tabMyJourney: any;
	tabNearMe: any;

	currentArea: any;

	constructor(
		public navCtrl: NavController,
	) {
		this.tabMyJourney = MyJourney;
		this.tabNearMe = NearMe;

		this.currentArea = 'Suffok County, VA';
	}

    chooseArea() {
        console.log('chooseArea');
    }
}
