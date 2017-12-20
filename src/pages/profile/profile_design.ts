import { Component } from '@angular/core';
import { ModalController, NavController } from 'ionic-angular';

import { ModalAccountUpdate } from '../modal_account_update/modal_account_update_design';

@Component({
	selector: 'page-profile',
	templateUrl: 'profile.html',
})

//********************************************
export class ProfilePage {
	showAchievements: any;

	number_of_stops: any;
	score: any;
	time_to_complete: any;
	leaderboard_position: any;

	constructor(
		public navCtrl: NavController,
        public modalCtrl: ModalController,
	) {
		this.showAchievements = false;

		this.number_of_stops = 27;
		this.score = 3745;
		this.time_to_complete = 373;
		this.leaderboard_position = 279;
	}

	//*****************
	updateEmail() {
        //show answer modal
        let myModal = this.modalCtrl.create(ModalAccountUpdate, {
            'email': 'fromprofile@test.com',
            'password': '11',
            'password_confirm': 'somethinglong'
        });
        myModal.present();
	}

	//*****************
	changePassword() {
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	format_ordinal(number) {
		//https://stackoverflow.com/questions/13627308/add-st-nd-rd-and-th-ordinal-suffix-to-a-number

		var suffix = ['th', 'st', 'nd', 'rd'];
		var v = number % 100;

		return this.humanize_number(number) + (suffix[(v-20)%10] || suffix[v] || suffix[0]);
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	humanize_number(number) {
		//https://stackoverflow.com/questions/40661634/formatting-a-number-to-have-commas-at-every-1000-factor
		return (number).toLocaleString('en');
	}
}
