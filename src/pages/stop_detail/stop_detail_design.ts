import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'page-stop_detail',
	templateUrl: 'stop_detail.html'
})

//********************************************
export class StopDetailPage {
	stop: any;
	tour: any;

	isOnTour: any; //controls whether to show the current tour or a list of tours
	showChallengeButton: any; //controls whether to show the challenge button or not (not linked to the isOnTour since darren wanted to be able to do a challenge anytime we're on this page)

	loggedIn: any;
	challengeDone: any;
	outsideGeofence: any;

	constructor(
        public navCtrl: NavController,
        public utils: TraipseUtils
	) {
		this.isOnTour = false;
		this.showChallengeButton = true;

		this.loggedIn = false;
		this.challengeDone = false;
		this.outsideGeofence = false;

		this.tour = {
			'name': 'Explore Staunton',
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
			'name': 'The Wine Cellar',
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
					'name_clean': 'Explore Staunton',
					'completed': 82,
					'score': '185',
					'status': 'in_progress', //for simplicity, i didn't include all the data points for in_progress items since the template won't show them
					'featured': true
				},
				{
					'name_clean': 'A road less traveled',
					'completed': 26,
					'score': '35',
					'status': 'in_progress'
				},
				{
					'name_clean': 'Tour the lake',
					'category': 'Exploring',
					'time_to_complete': 45, //in minutes
					'number_of_stops': 5,
					'score': '',
					'status': 'ready',
					'featured': true
				},
				{
					'name_clean': 'American Classic',
					'category': 'Foodie',
					'time_to_complete': 143, //135, //in minutes
					'number_of_stops': 6,
					'score': '',
					'status': 'ready'
				},
				{
					'name_clean': 'Win a Suffolk Farmer’s Market Gift Card',
					'category': 'Contest',
					'time_to_complete': 75, //in minutes
					'number_of_stops': 8,
					'score': '275',
					'status': 'completed'
				}
			],
			'challenges': [
				{
					'difficulty': 5,
				}
			]
		};
	}

	//*****************
	viewTourDetails(item) {
	}

	//*****************
	dismiss() {
	}
}
