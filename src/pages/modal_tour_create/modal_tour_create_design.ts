import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'modal-tour_create',
	templateUrl: 'modal_tour_create.html'
})

//********************************************
export class ModalTourCreate {
	parameters: any;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
        private utils: TraipseUtils,
	) {
		this.parameters = params.data;

		//supply sample data if not provided (only for design page)
		if (!params.data.correct_answer) {
			this.parameters = {
				'locations': [
					{'type':'stop', 'name':'The Depot Grille', 'score':0, 'status':'completed', 'checked':false},
					{'type':'stop', 'name':'Shenandoah Valley Brewing Co.', 'score':0, 'status':'completed', 'checked':false},
					{'type':'stop', 'name':'Sunspots Gallery with a really long title that should wrap', 'score':0, 'status':'in_progress', 'checked':false},
					{'type':'stop', 'name':'Elder Antique Cars', 'score':0, 'status':'ready', 'checked':false},
					{'type':'stop', 'name':'August Co. Courthouse', 'score':0, 'status':'ready', 'checked':false},
					{'type':'stop', 'name':'PC6-Historic Train Caboose', 'score':0, 'status':'ready', 'checked':false},
					{'type':'stop', 'name':'The Wine Cellar', 'score':0, 'status':'ready', 'checked':false},
					{'type':'stop', 'name':'Statler Bros. Tribute', 'score':0, 'status':'ready', 'checked':false},
					{'type':'stop', 'name':'Staunton Rail Depot', 'score':0, 'status':'ready', 'checked':false},
					{'type':'stop', 'name':'Pufferbellies Toys & Books', 'score':0, 'status':'completed', 'checked':false}
				],
				'total_found': 30,
				'showRandomizeButton': true //toggle to show the randomize button (only shown if we find total_found is more than the number of locations displayed)
			}
		}
	}

	//*****************
	dismiss() {
		this.viewCtrl.dismiss();
	}

	//*****************
	cancel() {
		this.viewCtrl.dismiss();
	}

	//*****************
	save() {
		this.viewCtrl.dismiss();
	}

	//*****************
	toggleStop(loc) {
		loc.checked = !loc.checked;
	}

	//*****************
	randomizeStops() {
		//swap out the list of checked stops (keeping the unchecked items at the top of the array)

		//remove checked items from the list (keep track to make sure we don't add these back in unless we have to. example: we only have 12 found, saved 5, and need 5 - going to need to reshow at least 3 of the previous stops)

		//find new random stops and append to the bottom of the list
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
