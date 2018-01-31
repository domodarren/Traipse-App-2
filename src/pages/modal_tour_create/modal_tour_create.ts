import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, LoadingController, AlertController } from 'ionic-angular';
import { TraipseUser } from '../../traipse-user.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseData } from '../../traipse-data.service';
import { HaversineService, GeoCoord } from 'ng2-haversine';
import { TourPage } from '../tour/tour';

declare var navigator: any;

@Component({
	selector: 'modal-tour_create',
	templateUrl: 'modal_tour_create.html'
})

//********************************************
export class ModalTourCreate {
    FAKE_DISTANCE: number = 99999;

    locations: any = {};
    stopsRequested: number = 0;
    categories: Array<number> = [];
    tourLength: number = 0;
    totalFound: number = 0;

    showSwapButton: boolean = true;

    startingLocation: any = true;
    codedAddress: string = '';

    showName: boolean = true;
    tourName: string = '';

    minStops: number = 0;

	constructor(
		private navCtrl: NavController,
		private params: NavParams,
		private viewCtrl: ViewController,
		private alertCtrl: AlertController,
		private loadingCtrl: LoadingController,
        private utils: TraipseUtils,
        private traipseData: TraipseData,
        private traipseUser: TraipseUser,
        private hvService: HaversineService
	) {
		this.locations = this.params.get('locations');
        this.decorateLocations(this.locations); // add some UI-related stuff

        if(this.locations) {
            // this the TOTAL # of matching tours
            this.totalFound = this.locations.length;
        }

        this.categories = this.params.get('categories');
        this.minStops = this.params.get('minStops');

        console.log('stop counts:',this.totalFound,this.minStops);

        // this is the user-requested tour length - if shorter than totalFound, 
        // we'll pick a subset of results from locations
        this.tourLength = this.params.get('tourLength');

        this.startingLocation = this.params.get('startingLocation');
        if(this.params.get('codedAddress')) {
            this.codedAddress = this.params.get('codedAddress');
        }

        if(this.tourLength < this.totalFound) {
            this.stopsRequested = this.tourLength;
            this.sortByDistance();
        } else {
            this.showSwapButton = false;
            this.stopsRequested = this.tourLength;
            this.tourLength = this.totalFound; //<= so the max # stops we can have is totalFound
            this.sortByDistance(); //still want to distance-order them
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
        if(this.totalFound < this.minStops) {
            return;
        }

        // get all the checked stops
        let selectedStops = this.locations.filter((elem,idx,array) => {
            return elem.checked;
        });

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Creating your tour'
        });
        loading.present();

        let name;
        if(this.tourName.length > 0) {
            name = this.tourName;
        } else {
            name = 'Custom tour of ' + this.utils.friendlyDatestamp();
        }
        
        let desc = 'Created on ' + this.utils.friendlyDatestamp(true) + ' at ' + this.utils.friendlyTimestamp();
        this.traipseData.createCustomTraipse(selectedStops, this.categories, name, desc)
            .then((newTour) => {
                console.log('created custom traipse:',newTour);
                loading.dismiss();
                this.startCustomTraipse(newTour.id);
            })
            .catch((err) => {
                console.log('error creating custom traipse!',err);
                this.showCreateError();
                loading.dismiss();
            });
	}

    startCustomTraipse(id: number) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Starting tour'
        });
        loading.present();

        this.viewCtrl.dismiss();
        this.traipseData.sendTabMessage('selectMyJourney');

        this.navCtrl.push(TourPage, {
            customId: id
        }).then(() => loading.dismiss());
    }

    // show an error popup
    showCreateError() {
        this.alertCtrl.create({
            title: 'Error creating tour',
            message: 'There\'s been a problem creating your custom tour. Please repeat your search and try again, or contact info@traipse.co if you continue to have problems.',
            enableBackdropDismiss: true,
            cssClass: 'primary',
            buttons: [{
                text: 'Ok',
                cssClass: 'secondary',
                handler: () => {}
            }]
        }).present();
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
