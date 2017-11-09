import { Component, ViewChild} from '@angular/core';
import { NavController, Platform } from 'ionic-angular';
//import { GoogleMap, GoogleMapsEvent, GoogleMapsLatLng } from 'ionic-native';

import { TraipseUtils } from '../../traipse-utils.service';

//https://www.joshmorony.com/integrating-native-google-maps-into-an-ionic-2-application/

@Component({
	selector: 'page-tour',
	templateUrl: 'tour.html'
})

//********************************************
export class TourPage {
	currentTour: any;
//	map: GoogleMap;

	showStopsPulldown: any;
	stops: any;
	selectedStop: any;
	completedStops: any;
	totalStops: any;
	tour: any;

	showSelected: any;
    incompleteMarkerPath: string = "assets/images/markers/location-incomplete-numbered/";
    completeMarkerPath: string = "assets/images/markers/location-complete-numbered/";
    selectedMarkerPath: string = "assets/images/markers/location-selected-numbered/";
    bonusChallenge: any;

	score: any;

	@ViewChild('stopList') stopListDiv; //this deeper control is NOT needed. left in here since it's a good reminder if you ever need to link to a specific div

	constructor(
		public navCtrl: NavController,
		public platform: Platform,

        public utils: TraipseUtils
	) {

		this.currentTour = 'Explore Staunton Tour';

		this.showStopsPulldown = false;
		this.stops = [
			{'stop_number':0, 'type':'stop', 'name':'The Depot Grille', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'completed'},
			{'stop_number':1, 'type':'stop', 'name':'Shenandoah Valley Brewing Co.', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'completed'},
			{'stop_number':2, 'type':'stop', 'name':'Sunspots Gallery with a really long title that should wrap', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'in_progress'},
			{'stop_number':3, 'type':'stop', 'name':'Elder Antique Cars', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'ready'},
			{'stop_number':4, 'type':'stop', 'name':'August Co. Courthouse', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Historical', 'score':0, 'status':'ready'},
			{'stop_number':5, 'type':'stop', 'name':'PC6-Historic Train Caboose', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Historical', 'score':0, 'status':'ready'},
			{'stop_number':6, 'type':'stop', 'name':'The Wine Cellar', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'ready'},
			{'stop_number':7, 'type':'stop', 'name':'Statler Bros. Tribute', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'ready'},
			{'stop_number':8, 'type':'stop', 'name':'Elder Antique Cars v2', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'completed'},
			{'stop_number':9, 'type':'bonus', 'name':'Staunton Rail Depot', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Historical', 'score':0, 'status':'ready'},
			{'stop_number':10, 'type':'bonus', 'name':'Pufferbellies Toys & Books', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Store', 'score':0, 'status':'completed'}
		];
		this.selectedStop = 0;
		this.completedStops = 4; //not counting bonus
		this.totalStops = 9; //not counting bonus

		this.showSelected = false;

		this.score = 3325;
		this.bonusChallenge = {'stop_number':10, 'type':'bonus', 'name':'Pufferbellies Toys & Books', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Store', 'score':0, 'status':'completed'};

		this.tour = {
			'name_clean': 'tour name'
		};

		platform.ready().then(() => {
			this.loadMap();
//			this.select_stop(this.stops[0]);
		});
	}

	//*****************
	getSelectedMarker() {
		let markerNum: string = (this.selectedStop+1).toString() + ".png";
		return this.selectedMarkerPath + markerNum;
	}

	//*****************
	getStopMarker(id) {
		// get the index of this stop
		let idx: number;
		for(let i=0; i<this.stops.length; i++) {
			if(this.stops[i].id == id) {
				idx = i;
				break;
			}
		}

		let markerNum: string = (idx+1).toString() + ".png";

		if(idx == this.selectedStop && this.showSelected) {
			//return this.selectedMarkerPath + markerNum;
			return ''; //should make the selected marker disappear in favor of the non-clustered version
		} else {
			if(this.stops[idx].status == 'completed') {
				return this.completeMarkerPath + markerNum;
			} else {
				return this.incompleteMarkerPath + markerNum;
			}
		}
	}

	//*****************
	loadMap() {
/*
		let location = new GoogleMapsLatLng(-34.9290,138.6010);

		this.map = new GoogleMap('map', {
			'backgroundColor': 'white',
			'controls': {
				'compass': true,
				'myLocationButton': true,
				'indoorPicker': true,
				'zoom': true
			},
			'gestures': {
				'scroll': true,
				'tilt': true,
				'rotate': true,
				'zoom': true
			},
			'camera': {
				'latLng': location,
				'tilt': 30,
				'zoom': 15,
				'bearing': 50
			}
		});

		this.map.on(GoogleMapsEvent.MAP_READY).subscribe(() => {
			console.log('Map is ready!');
		});
*/
	}

	//*****************
	toggleStopList(id) {
		this.showStopsPulldown = !this.showStopsPulldown;
	}

	//*****************
	selectStop(item) {
		//in the real app, you'll want to determine if bonus or not to determine if we should allow a click. and if so, if the click should immediately open the challenge page since there's no map pin
		this.selectedStop = this.stops[item.stopNumber];
		this.showStopsPulldown = false;
	}

	//*****************
	nextStop() {
		var stopNumber = (this.selectedStop) ? this.selectedStop.stopNumber : 0;

		//in the real app, we might want to walk through list until we find the next uncompleted stop?
		//for the design page we're just going to go to the next in the list
		stopNumber++;
		if (stopNumber >= this.stops.length) {stopNumber = 0;}

		//select this stop
		this.selectStop(this.stops[stopNumber]);
	}

	//*****************
	view_stop_details(item) {
console.log(item);
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	humanize_number(number) {
		//https://stackoverflow.com/questions/40661634/formatting-a-number-to-have-commas-at-every-1000-factor
		return (number).toLocaleString('en');
	}
}
