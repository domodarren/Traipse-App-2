import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'modal-certificate',
	templateUrl: 'modal_certificate.html'
})

export class ModalCertificate {
    pageName: string = "ModalCertificate";

	link_text: any;

	constructor(public navCtrl: NavController) {
		this.link_text = "docs";
	}
}
