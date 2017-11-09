import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';

@Component({
	selector: 'page-tour_detail',
	templateUrl: 'tour_detail.html'
})

//********************************************
export class TourDetailPage {
	link_text: any;
	tour: any;
	area: any;

	constructor(
		public navCtrl: NavController,
        public navParams: NavParams
	) {
		this.link_text = "DOCS";

		this.tour = {
			'name': 'Explore Staunton',
			'description': '<p>An introduction to the <strong>City of Staunton</strong> - some of its major landmarks and attractions, as well as a sampling of the local businesses that help make it so unique. While you can take the stops in any order, walking can be minimized if you consult the map view.</p><p><em>NOTE: Some stops may not be available at all times due to store hours. If you encounter a stop that is inaccessible, please skip it and return at a later time to complete the tour.</em></p>',
			'area': {
				'name': 'Staunton, VA'
			},
			'category': 'Contest',
			'time_to_complete': 75, //in minutes
			'number_of_stops': 8,
			'score': '275',
			'rating': 70,
			'status': 'ready',
			'sponsor': {
				'label': 'Blue Eagle Credit Union',
				'image': 'assets/images/placeholder/sponsor_001.png',
				'link': 'http://www.apple.com/' //link to website. makes the logo active
			},
			'images': [
				{'url':'assets/images/placeholder/stop_001.jpg', 'width':320, 'height':240},
				{'url':'assets/images/placeholder/stop_002.jpg', 'width':320, 'height':240},
				{'url':'assets/images/placeholder/stop_003.jpg', 'width':320, 'height':240}
			],
			'locations': [
				{'type':'stop', 'name':'The Depot Grille', 'score':0, 'status':'completed'},
				{'type':'stop', 'name':'Shenandoah Valley Brewing Co.', 'score':0, 'status':'completed'},
				{'type':'stop', 'name':'Sunspots Gallery with a really long title that should wrap', 'score':0, 'status':'in_progress'},
				{'type':'stop', 'name':'Elder Antique Cars', 'score':0, 'status':'ready'},
				{'type':'stop', 'name':'August Co. Courthouse', 'score':0, 'status':'ready'},
				{'type':'stop', 'name':'PC6-Historic Train Caboose', 'score':0, 'status':'ready'},
				{'type':'stop', 'name':'The Wine Cellar', 'score':0, 'status':'ready'},
				{'type':'stop', 'name':'Statler Bros. Tribute', 'score':0, 'status':'ready'},
				{'type':'bonus', 'name':'Staunton Rail Depot', 'score':0, 'status':'ready'},
				{'type':'bonus', 'name':'Pufferbellies Toys & Books', 'score':0, 'status':'completed'}
			]
		};

		this.area = {
			'name': 'Staunton, VA'
		}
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

	//*****************
	view_sponsor(item) {
	}
}
