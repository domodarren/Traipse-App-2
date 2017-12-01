import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'modal-tour_create',
	templateUrl: 'modal_tour_create.html'
})

//********************************************
export class ModalTourCreate {
    locations: any = {};
    tourLength: number = 0;
    totalFound: number = 0;
    showRandomizeButton: boolean = true;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
        private utils: TraipseUtils,
	) {
		this.locations = this.params.get('locations');
        this.decorateLocations(this.locations); // add some UI-related stuff

        if(this.locations) {
            // this the TOTAL # of matching tours
            this.totalFound = this.locations.length;
        }

        // this is the user-requested tour length - if shorter than totalFound, 
        // pick a random set of results from locations
        this.tourLength = this.params.get('tourLength');

        if(this.tourLength < this.totalFound) {
            this.randomizeStops();
        }


        /*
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
         */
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
	private randomizeStops() {
        // items that are 'selected' are actually displayed and selected for inclusion in the tour. 
        // items that are NOT 'checked' have been de-selected by the user, and not displaying/including 
        // them is preferred - though they can be actually picked if the user unchecks more stops 
        // than the desired tour length.
        //
        // when data is loaded from the intial custom tour screen, all locations will be selected AND
        // checked. this function will de-select as many as necessary to come in under the tourLength
        // parameter (the user-specified length).
        
        let checked = [];
        let unchecked = [];

        // first, randomize the order of the locations array - changes the order of everything. 
        // after that we'll preferentially set the 'selected' flags to favor checked items 
        // (no matter what the master array order).
        this.utils.shuffleArray(this.locations);

        // split the locations list into 'checked' and 'unchecked' buckets
        for(let loc of this.locations) {
            if(loc.checked) {
                checked.push(loc);
            } else {
                unchecked.push(loc);
            }
        }

        // select/unselect elements up to tourLength
        let selected = 0;
        for(let loc of checked) {
            if(selected < this.tourLength) {
                loc.selected = true;
                selected++;
            } else {
                loc.selected = false;
            }
        }
        for(let loc of unchecked) {
            if(selected < this.tourLength) {
                loc.selected = true;
                selected++;
            } else {
                loc.selected = false;
            }
        }

        // sort checked items before unchecked items in the array
        this.locations.sort((a,b) => {
            if( (a.checked && b.checked) || (!a.checked && !b.checked) ) {
                return 0;
            } else if(a.checked && !b.checked) {
                return -1;
            } else {
                return 1;
            }
        });
	}

    private decorateLocations(locations: any) {
        for(let loc of locations) {
            loc.checked = true; // all included by default; randomize will knock
                                // some out (later) if there are more than desired
            loc.selected = true; 
        }
    }

}
