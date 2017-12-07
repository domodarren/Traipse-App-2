import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { HaversineService, GeoCoord } from 'ng2-haversine';

@Component({
	selector: 'modal-tour_create',
	templateUrl: 'modal_tour_create.html'
})

//********************************************
export class ModalTourCreate {
    FAKE_DISTANCE: number = 99999;

    locations: any = {};
    stopsRequested: number = 0;
    tourLength: number = 0;
    totalFound: number = 0;
    showRandomizeButton: boolean = true;

    startingLocation: any = true;
    codedAddress: string = '';

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
        private utils: TraipseUtils,
        private hvService: HaversineService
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

        this.startingLocation = this.params.get('startingLocation');
        if(this.params.get('codedAddress')) {
            this.codedAddress = this.params.get('codedAddress');
        }

        if(this.tourLength < this.totalFound) {
            this.stopsRequested = this.tourLength;
            this.sortByDistance();
        } else {
            this.stopsRequested = this.tourLength;
            this.tourLength = this.totalFound; //<= so the max # stops we can have is totalFound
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
        if(loc.distance) {
            if(!loc.checked) {
                loc.savedDistance = loc.distance;
                loc.distance = this.FAKE_DISTANCE; //fake distance to move it to the bottom of the array
                this.FAKE_DISTANCE++; //so that de-selected stops will be recycled in fifo order
            } else {
                loc.distance = loc.savedDistance; //put this back where it goes for re-sorting
            }
        }
	}

    // sort stops by distance - either current position, or an input address (todo)
    private sortByDistance() {
        console.log('doing sortByDistance');

        let startingPos: GeoCoord = {
            latitude: this.startingLocation['coords']['latitude'],
            longitude: this.startingLocation['coords']['longitude']
        };

        // add distances to stops that don't already have them
        for(let loc of this.locations) {
            if(!loc.distance) {
                let locPos: GeoCoord = {
                    latitude: loc.lat,
                    longitude: loc.lng
                };
                loc.distance = this.hvService.getDistanceInMeters(startingPos, locPos);
            }
            //...and also unselect everything; selections will be reset at the end post-sorting
            loc.selected = false;
        }

        // sort whole array by distane
        this.locations.sort((a,b) => {
            if(a.distance < b.distance) {
                return -1;
            } else if(a.distance > b.distance) {
                return 1;
            } else {
                return 0;
            }
        });

        // now update checked items, starting from position 0 in the array -
        // this will update the list to have closest items that user didn't explicitly deselect
        for(let idx=0; idx < this.locations.length; idx++) {
            if(idx == this.tourLength) break;

            this.locations[idx].checked = true;
            this.locations[idx].selected = true;
        }
    }

    private decorateLocations(locations: any) {
        for(let loc of locations) {
            loc.checked = false; // actual selections will be updated by sorting function
            loc.selected = false;
        }
    }

}
