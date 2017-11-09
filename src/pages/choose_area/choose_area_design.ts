import { Component } from '@angular/core';
import { ModalController, NavController } from 'ionic-angular';

import { ModalAreaMissing } from '../modal_area_missing/modal_area_missing_design';

@Component({
	selector: 'page-choose_area',
	templateUrl: 'choose_area.html',
})

//********************************************
export class ChooseAreaPage {
    areas: any;

	currentArea: any;
	searchTerm: any;
	hasSearchQuery: any;

    hideBackButton: boolean = false;

	constructor(
		public modalCtrl: ModalController,
		public navCtrl: NavController,
	) {
		this.hasSearchQuery = false;
		this.hideBackButton = false;

		//fake a search for chicago
		this.currentArea = 'Suffok County, VA';
		this.searchTerm = ''; //'chicago';

		//if we started with a search term, then change to show that
		if (this.searchTerm) {this.onChangeSearch(this.searchTerm);}

		this.areas = [];

		if (this.hasSearchQuery) {
			for (let i = 0; i < 10; i++) {
				this.areas.push({
					name: this.searchTerm + ' area ' + (this.areas.length + 1),
					num_tours: (Math.random() > .5) ? Math.floor(Math.random() * 20) + 1 : 0
				});
			}
		}
	}

	//*****************
	onChangeSearch(term) {
		if (!this.searchTerm) {
			this.hasSearchQuery = (this.searchTerm) ? true : false;
			this.areas = [];
			return;
		}

		//fake search for now
		setTimeout(() => {
			this.hasSearchQuery = (this.searchTerm) ? true : false;
			this.areas = [];

			if (this.hasSearchQuery) {
				for (let i = 0; i < 10; i++) {
					this.areas.push({
						name: this.searchTerm + ' area ' + (this.areas.length + 1),
						num_tours: (Math.random() > .5) ? Math.floor(Math.random() * 20) + 1 : 0
					});
				}
			}
		}, 500);
	}

	//*****************
	loadMoreAreas(infiniteScroll) {
		//only do the fake load if we have a search term
		if (!this.searchTerm) {
			infiniteScroll.complete();
			return;
		}

		setTimeout(() => {
			for (let i = 0; i < 30; i++) {
				this.areas.push({
					name: this.searchTerm + ' area ' + (this.areas.length + 1),
					num_tours: Math.floor(Math.random() * 20)
				});
			}

			infiniteScroll.complete();
		}, 500);
	}

	//*****************
	chooseArea(item) {
		console.log('------choose area');
		console.log(item);

		//show modal
		if (item.num_tours == 0) {
			let myModal = this.modalCtrl.create(ModalAreaMissing, item);
			myModal.present();
		}
	}
}
