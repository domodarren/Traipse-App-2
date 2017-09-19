import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

//tab content
import { Login } from '../login/login_design';
import { Signup } from '../signup/signup_design';

@Component({
	selector: 'page-account',
	templateUrl: 'account.html',
})

//********************************************
export class AccountPage {
    tabLogin: any;
    tabSignup: any;

	constructor(
		public navCtrl: NavController,
	) {
        this.tabLogin = Login;
        this.tabSignup = Signup;
	}
}
