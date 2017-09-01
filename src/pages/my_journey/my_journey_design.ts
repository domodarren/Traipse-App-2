import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'page-my_journey',
	templateUrl: 'my_journey.html'
})

//********************************************
export class MyJourney {
	link_text: any;
	tour_class: any;

	tour_data = [];

	constructor(
		public navCtrl: NavController,
	) {
		this.link_text = "DOCS";
		this.tour_class = 'secondary';

		this.tour_data = [
			{
				'title': 'Explore Staunton',
				'completed': 82,
				'score': '185',
				'status': 'in_progress', //for simplicity, i didn't include all the data points for in_progress items since the template won't show them
				'featured': true
			},
			{
				'title': 'A road less traveled',
				'completed': 26,
				'score': '35',
				'status': 'in_progress'
			},
			{
				'title': 'Tour the lake',
				'category': 'Exploring',
				'time_to_complete': 45, //in minutes
				'number_of_stops': 5,
				'score': '',
				'status': 'ready',
				'featured': true
			},
			{
				'title': 'American Classic',
				'category': 'Foodie',
				'time_to_complete': 143, //135, //in minutes
				'number_of_stops': 6,
				'score': '',
				'status': 'ready'
			},
			{
				'title': 'Win a Suffolk Farmer’s Market Gift Card',
				'category': 'Contest',
				'time_to_complete': 75, //in minutes
				'number_of_stops': 8,
				'score': '275',
				'status': 'completed'
			},
		];
	}

	//*****************
	view_tour_details(item) {
		console.log('-----view tour details for ' + item.title);
		console.log(item);
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	format_time(time) {
		//round to nearest 15 minute mark
		time = Math.round(time / 15) * 15;

		var label = '';

		var hours = time / 60; //Math.floor(time / 60);
		var minutes = (time % 60); //ignore any hours

		if (hours >= 1) {
			//hours
			label = "" + hours + ' hour';
			label += (hours == 1) ? '' : 's';
		} else {
			//minutes
			label = "" + minutes + ' minute';
			label += (minutes == 1) ? '' : 's';
		}

		return label;
	}
}
