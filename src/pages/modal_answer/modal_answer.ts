import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'modal-answer',
	templateUrl: 'modal_answer.html'
})

export class ModalAnswer {
	link_text: any;

	constructor(public navCtrl: NavController) {
		this.link_text = "docs";
	}
}
