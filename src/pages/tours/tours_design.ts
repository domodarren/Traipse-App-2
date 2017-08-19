import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

//tab content
import { TourList } from '../tour_list/tour_list_design';
import { TourMap } from '../tour_map/tour_map_design';

@Component({
	selector: 'page-tours',
	templateUrl: 'tours.html',
})

//********************************************
export class ToursPage {
	tab_tour_list: any;
	tab_tour_map: any;

	constructor(
		public navCtrl: NavController,
	) {
		this.tab_tour_list = TourList;
		this.tab_tour_map = TourMap;
	}
}
