import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'page-stop_detail',
	templateUrl: 'stop_detail.html'
})

//********************************************
export class StopDetailPage {
	link_text: any;
	stop: any;
	tour: any;

	is_on_tour: any; //controls whether to show the current tour or a list of tours
	show_challenge_button: any; //controls whether to show the challenge button or not (not linked to the is_on_tour since darren wanted to be able to do a challenge anytime we're on this page)

	constructor(
		public navCtrl: NavController
	) {
		this.link_text = "DOCS";

		this.is_on_tour = false;
		this.show_challenge_button = true;

		this.tour = {
			'title': 'Explore Staunton',
			'description': '<p>An introduction to the <strong>City of Staunton</strong> - some of its major landmarks and attractions, as well as a sampling of the local businesses that help make it so unique. While you can take the stops in any order, walking can be minimized if you consult the map view.</p><p><em>NOTE: Some stops may not be available at all times due to store hours. If you encounter a stop that is inaccessible, please skip it and return at a later time to complete the tour.</em></p>',
			'area': 'Staunton, VA',
			'category': 'Contest',
			'time_to_complete': 75, //in minutes
			'number_of_stops': 8,
			'score': '275',
			'rating': 70,
			'status': 'ready'
		}

		this.stop = {
			'stop_number': 3,
			'title': 'The Wine Cellar',
			'description': '<p>This restaurant, transformed from the historic train station’s freight depot, sits right next to the tracks and overlooks several old cabooses.</p>',
			'fun_fact': 'The checkout counter is made from recycled pieces of the original ticket counters.',
			'directions': 'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401',
			'hours': 'Mon-Fri 9am-12pm, 1pm-5pm<br />Sat 8:30am-6pm<br />Sun 12pm-5pm', //parser to change array from API to a string to pass to the template
			'images': [
				{'url':'assets/images/placeholder/stop_001.jpg', 'width':320, 'height':240},
				{'url':'assets/images/placeholder/stop_002.jpg', 'width':320, 'height':240},
				{'url':'assets/images/placeholder/stop_003.jpg', 'width':320, 'height':240}
			],
			'tours': [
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
				}
			]
		};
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

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	format_ordinal(number) {
		//https://stackoverflow.com/questions/13627308/add-st-nd-rd-and-th-ordinal-suffix-to-a-number

		var suffix = ['th', 'st', 'nd', 'rd'];
		var v = number % 100;

		return this.humanize_number(number) + (suffix[(v-20)%10] || suffix[v] || suffix[0]);
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	humanize_number(number) {
		//https://stackoverflow.com/questions/40661634/formatting-a-number-to-have-commas-at-every-1000-factor
		return (number).toLocaleString('en');
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	format_css_background_url(url) {
		return "url('" + url + "')";
	}

	//*****************
	view_tour_details(item) {
	}

	//*****************
	dismiss() {
	}
}
