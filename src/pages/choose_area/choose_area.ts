import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'page-choose_area',
	templateUrl: 'choose_area.html'
})

export class ChooseAreaPage {
	link_text: any;

	constructor(public navCtrl: NavController) {
		this.link_text = "docs";
	}
}
