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
	link_text: any;
	current_tour: any;
//	map: GoogleMap;

	show_stops_pulldown: any;
	stops: any;
	selected_stop: any;
	completed_stops: any;
	total_stops: any;

	score: any;

	@ViewChild('stop_list') stop_list_div; //this deeper control is NOT needed. left in here since it's a good reminder if you ever need to link to a specific div

	constructor(
		public navCtrl: NavController,
		public platform: Platform
	) {
		this.link_text = "DOCS";

		this.current_tour = 'Explore Staunton Tour';

		this.show_stops_pulldown = false;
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
		this.selected_stop = {};
		this.completed_stops = 4; //not counting bonus
		this.total_stops = 9; //not counting bonus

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
	toggle_stop_list(id) {
		this.show_stops_pulldown = !this.show_stops_pulldown;
	}

	//*****************
	select_stop(item) {
		//in the real app, you'll want to determine if bonus or not to determine if we should allow a click. and if so, if the click should immediately open the challenge page since there's no map pin
		this.selected_stop = this.stops[item.stop_number];
		this.show_stops_pulldown = false;
	}

	//*****************
	next_stop() {
		var stop_number = (this.selected_stop) ? this.selected_stop.stop_number : 0;

		//in the real app, we might want to walk through list until we find the next uncompleted stop?
		//for the design page we're just going to go to the next in the list
		stop_number++;
		if (stop_number >= this.stops.length) {stop_number = 0;}

		//select this stop
		this.select_stop(this.stops[stop_number]);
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
