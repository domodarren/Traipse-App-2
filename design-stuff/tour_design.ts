import { Component, ViewChild} from '@angular/core';
import { NavController, Platform } from 'ionic-angular';
//import { GoogleMap, GoogleMapsEvent, GoogleMapsLatLng } from 'ionic-native';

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

	score: any;

	@ViewChild('stopList') stopListDiv; //this deeper control is NOT needed. left in here since it's a good reminder if you ever need to link to a specific div

	constructor(
		public navCtrl: NavController,
		public platform: Platform
	) {

		this.currentTour = 'Explore Staunton Tour';

		this.showStopsPulldown = false;
		this.stops = [
			{'stop_number':0, 'type':'stop', 'title':'The Depot Grille', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'completed'},
			{'stop_number':1, 'type':'stop', 'title':'Shenandoah Valley Brewing Co.', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'completed'},
			{'stop_number':2, 'type':'stop', 'title':'Sunspots Gallery with a really long title that should wrap', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'in_progress'},
			{'stop_number':3, 'type':'stop', 'title':'Elder Antique Cars', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'ready'},
			{'stop_number':4, 'type':'stop', 'title':'August Co. Courthouse', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Historical', 'score':0, 'status':'ready'},
			{'stop_number':5, 'type':'stop', 'title':'PC6-Historic Train Caboose', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Historical', 'score':0, 'status':'ready'},
			{'stop_number':6, 'type':'stop', 'title':'The Wine Cellar', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'ready'},
			{'stop_number':7, 'type':'stop', 'title':'Statler Bros. Tribute', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'ready'},
			{'stop_number':8, 'type':'stop', 'title':'Elder Antique Cars v2', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Restaurant', 'score':0, 'status':'completed'},
			{'stop_number':9, 'type':'bonus', 'title':'Staunton Rail Depot', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Historical', 'score':0, 'status':'ready'},
			{'stop_number':10, 'type':'bonus', 'title':'Pufferbellies Toys & Books', 'directions':'Intersection of E Frederick and N Coalter Streets, Staunton, VA 24401', 'category':'Store', 'score':0, 'status':'completed'}
		];
		this.selectedStop = 0;
		this.completedStops = 4; //not counting bonus
		this.totalStops = 9; //not counting bonus

		this.score = 3325;

		platform.ready().then(() => {
			this.loadMap();
//			this.select_stop(this.stops[0]);
		});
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
