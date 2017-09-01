import { Component } from '@angular/core';
import { ModalController, NavController } from 'ionic-angular';

import { ModalAreaMissing } from '../modal_area_missing/modal_area_missing_design';

@Component({
	selector: 'page-choose_area',
	templateUrl: 'choose_area.html',
})

//********************************************
export class ChooseAreaPage {
	areas = [];

	current_area: any;
	search_term: any;
	has_search_query: any;

	constructor(
		public modalCtrl: ModalController,
		public navCtrl: NavController,
	) {
		this.has_search_query = false;

		//fake a search for chicago
		this.current_area = 'Suffok County, VA';
		this.search_term = ''; //'chicago';

		//if we started with a search term, then change to show that
		if (this.search_term) {this.on_change_search(this.search_term);}
	}

	//*****************
	on_change_search(term) {
		if (!this.search_term) {
			this.has_search_query = (this.search_term) ? true : false;
			this.areas = [];
			return;
		}

		//fake search for now
		setTimeout(() => {
			this.has_search_query = (this.search_term) ? true : false;
			this.areas = [];

			if (this.has_search_query) {
				for (let i = 0; i < 10; i++) {
					this.areas.push({
						title: this.search_term + ' area ' + (this.areas.length + 1),
						tour_quantity: (Math.random() > .5) ? Math.floor(Math.random() * 20) + 1 : 0
					});
				}
			}
		}, 500);
	}

	//*****************
	load_more_areas(infiniteScroll) {
		//only do the fake load if we have a search term
		if (!this.search_term) {
			infiniteScroll.complete();
			return;
		}

		setTimeout(() => {
			for (let i = 0; i < 30; i++) {
				this.areas.push({
					title: this.search_term + ' area ' + (this.areas.length + 1),
					tour_quantity: Math.floor(Math.random() * 20)
				});
			}

			infiniteScroll.complete();
		}, 500);
	}

	//*****************
	choose_area(item) {
		console.log('------choose area');
		console.log(item);

		//show modal
		if (item.tour_quantity == 0) {
			let myModal = this.modalCtrl.create(ModalAreaMissing, item);
			myModal.present();
		}
	}
}
