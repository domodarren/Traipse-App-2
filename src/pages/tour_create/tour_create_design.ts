import { Component } from '@angular/core';
import { ModalController, NavController } from 'ionic-angular';

import { ModalTourCreate } from '../modal_tour_create/modal_tour_create_design';

@Component({
	selector: 'page-tour_create',
	templateUrl: 'tour_create.html'
})

//********************************************
export class TourCreate {
	link_text: any;
	tour_class: any;

	tour_data = [];

	filter: any;

	constructor(
		public navCtrl: NavController,
        public modalCtrl: ModalController,
	) {
		this.link_text = "DOCS";
		this.tour_class = 'secondary';

		this.filter = {
			'category': [
				{'id':1, 'label': 'Foodie', 'active': false},
				{'id':2, 'label': 'Historical', 'active': false},
				{'id':3, 'label': 'Restaurant', 'active': false},
				{'id':4, 'label': 'Store', 'active': false},
				{'id':5, 'label': 'Landmark', 'active': false},
			],
			'currently_open': false, //true/false toggle
			'difficulty': {
				'min': null, //null if not set, otherwise 1-5
				'max': null
			},
			'duration': {
				'min': null,
				'max': null
			},
			'include_completed_stops': false, //true/false toggle
			'number_of_stops': 0,
			'distance': 0, //in miles
		};
	}

	//*****************
	submit() {
        //show answer modal
        let myModal = this.modalCtrl.create(ModalTourCreate); //, {} add data in real function call
        myModal.present();
	}

	//*****************
	toggleCategory(category) {
		category.active = !category.active;
	}

	//*****************
	toggleCurrentlyOpen() {
		this.filter.currently_open = !this.filter.currently_open;
	}

	//*****************
	editDifficulty() {
		this.filter.difficulty.min = 1;
		this.filter.difficulty.max = 3;
	}

	//*****************
	resetDifficulty() {
		this.filter.difficulty.min = null;
		this.filter.difficulty.max = null;
	}

	//*****************
	editDistance() {
		this.filter.distance = 2;
	}

	//*****************
	resetDistance() {
		this.filter.distance = 0;
	}

	//*****************
	editDuration() {
		this.filter.duration.min = 15;
		this.filter.duration.max = 90;
	}

	//*****************
	resetDuration() {
		this.filter.duration.min = null;
		this.filter.duration.max = null;
	}

	//*****************
	editNumberOfStops() {
		this.filter.number_of_stops = 10;
	}

	//*****************
	resetNumberOfStops() {
		this.filter.number_of_stops = 0;
	}

	//*****************
	toggleIncludeCompletedStops() {
		this.filter.include_completed_stops = !this.filter.include_completed_stops;
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	format_difficulty(difficulty) {
		var has_min = (difficulty.min !== null) ? true : false;
		var has_max = (difficulty.max !== null) ? true : false;

		if (!has_min && !has_max) {
			return ''; //shouldn't get here
		} else if (!has_min) {
			return 'Difficulty ' + difficulty.max + ' or less';
		} else if (!has_max) {
			return 'Difficulty ' + difficulty.min + ' or greater';
		} else if (Math.abs(difficulty.max - difficulty.min) == 1) {
			//has both but only 1 apart
			return 'Difficulty ' + difficulty.min + ' or ' + difficulty.max;
		} else {
			//has both
			return 'Difficulty between ' + difficulty.min + ' - ' + difficulty.max;
		}
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	format_duration(duration) {
		var has_min = (duration.min !== null) ? true : false;
		var has_max = (duration.max !== null) ? true : false;

		if (!has_min && !has_max) {
			return ''; //shouldn't get here
		} else if (!has_min) {
			return '< ' + this.format_time(duration.max);
		} else if (!has_max) {
			return '> ' + this.format_time(duration.min);
		} else {
			//has both
			return this.format_time(duration.min) + ' - ' + this.format_time(duration.max);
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
}
