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
	tab_my_journey: any;
	tab_near_me: any;

	current_area: any;

	constructor(
		public navCtrl: NavController,
	) {
		this.tab_my_journey = MyJourney;
		this.tab_near_me = NearMe;

		this.current_area = 'Suffok County, VA';
	}
}
