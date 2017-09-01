import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';

@Component({
	selector: 'modal-answer',
	templateUrl: 'modal_answer.html'
})

//********************************************
export class ModalAnswer {
	link_text: any;
	parameters: any;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
	) {
		this.link_text = "DOCS";
		this.parameters = params.data;

		//supply sample data if not provided (only for design page)
		if (!params.data.correct_answer) {
			this.parameters = {
				'correct_answer': '1676',
				'explanation': '<p>The house announces its construction date in Roman numerals: 1891; and its address in Arabic numerals: 215.</p><p>Subtract 215 from 1891 and you get 1676.</p><p>Think about what it would be like to live in a castle, and move on to your next stop.</p>',
				'is_correct': true,
				'points_earned': 35,
				'show_bonus_button': true
			}
		}
	}

	//*****************
	//need to make this a global function to avoid copy/pasting into each .ts file
	humanize_number(number) {
		//https://stackoverflow.com/questions/40661634/formatting-a-number-to-have-commas-at-every-1000-factor
		return (number).toLocaleString('en');
	}

	//*****************
	post_to_twitter() {
		console.log('post to twitter');
	}

	//*****************
	post_to_facebook() {
		console.log('post to facebook');
	}

	//*****************
	view_bonus_challenge() {
		console.log('view bonus challenge');
	}

	//*****************
	rate_challenge() {
		console.log('rate this challenge');
	}

	//*****************
	dismiss() {
		this.viewCtrl.dismiss();
	}
}
