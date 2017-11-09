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

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
        private utils: TraipseUtils,
	) {
		this.parameters = params.data;

		//supply sample data if not provided (only for design page)
		if (!params.data.correct_answer) {
			this.parameters = {
				'correctAnswer': '1676',
				'explanation': '<p>The house announces its construction date in Roman numerals: 1891; and its address in Arabic numerals: 215.</p><p>Subtract 215 from 1891 and you get 1676.</p><p>Think about what it would be like to live in a castle, and move on to your next stop.</p>',
				'isCorrect': true,
				'pointsEarned': 35,
				'showBonusButton': true
			}
		}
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
