import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'modal-answer',
	templateUrl: 'modal_answer.html'
})

//********************************************
export class ModalAnswer {
	parameters: any;
    showShareFB: boolean = false;
    showShareTwitter: boolean = true;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
        private utils: TraipseUtils
	) {
		this.parameters = params.data;
        console.log(this.parameters);
	}

	//*****************
	postToTwitter() {
		console.log('post to twitter');
	}

	//*****************
	postToFacebook() {
		console.log('post to facebook');
	}

	//*****************
	viewBonusChallenge() {
		console.log('view bonus challenge');
	}

	//*****************
	rateChallenge() {
		console.log('rate this challenge');
	}

	//*****************
	dismiss() {
		this.viewCtrl.dismiss();
	}
}
