import { Component, ViewChild } from '@angular/core';
import { App, NavController, Platform, Tabs } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';

import { GoogleAnalytics } from '@ionic-native/google-analytics';

//tab content
import { Login } from '../login/login';
import { Signup } from '../signup/signup';

@Component({
    selector: 'page-account',
    templateUrl: 'account.html'
})

export class AccountPage {
    pageName: string = "AccountPage";

    tabLogin: any;
    tabSignup: any;

    @ViewChild('accountTabs') accountTabs: Tabs;

    constructor(
        public navCtrl: NavController,
        public platform: Platform,
        public traipseData: TraipseData,
        private ga: GoogleAnalytics
    ) {
        this.tabLogin = Login;
        this.tabSignup = Signup;
    }

    ionViewDidLoad() {
        this.accountTabs.ionChange.subscribe((ev) => {
            console.log('accountTabs ionChange');
            this.ga.trackView(ev.root.name);
        });
    }
}
