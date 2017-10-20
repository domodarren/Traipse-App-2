import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'modal-area_missing',
	templateUrl: 'modal_area_missing.html'
})

export class ModalAreaMissing {
    pageName: string = "ModalAreaMissing";

	link_text: any;

	constructor(public navCtrl: NavController) {
		this.link_text = "docs";
	}
}
