import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'page-my_journey',
	templateUrl: 'my_journey.html'
})

//********************************************
export class MyJourney {
	linkText: any;
	tourClass: any;

	tourData = [];

	constructor(
		public navCtrl: NavController,
        public utils: TraipseUtils
	) {
		this.tourClass = 'secondary';

		this.tourData = [
			{
				'name': 'Explore Staunton',
				'completed': 82,
				'score': '185',
				'status': 'in_progress', //for simplicity, i didn't include all the data points for in_progress items since the template won't show them
				'featured': true
			},
			{
				'name': 'A road less traveled',
				'completed': 26,
				'score': '35',
				'status': 'in_progress'
			},
			{
				'name': 'Tour the lake',
				'category': 'Exploring',
				'time_to_complete': 45, //in minutes
				'locations': [1,2,3,4,5],
				'score': '',
				'status': 'ready',
				'featured': true
			},
			{
				'name': 'American Classic',
				'category': 'Foodie',
				'time_to_complete': 143, //135, //in minutes
				'locations': [1,2,3,4,5,6],
				'score': '',
				'status': 'ready'
			},
			{
				'name': 'Win a Suffolk Farmer’s Market Gift Card',
				'category': 'Contest',
				'time_to_complete': 75, //in minutes
				'locations': [1,2,3,4,5,643,4,5],
				'score': '275',
				'status': 'completed'
			},
		];
	}

	//*****************
	viewTourDetails(item) {
		console.log('-----view tour details for ' + item.title);
		console.log(item);
	}
}
