import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'page-local_notification',
	templateUrl: 'local_notification.html'
})

export class LocalNotificationPage {
    pageName: string = "LocalNotificationPage";

    notificationData: any;
    title: string;
    bodyText: string = null;
    image: string;
    url: string;

    constructor(
        public navCtrl: NavController,
        public params: NavParams,
        private iab: InAppBrowser,
        private utils: TraipseUtils
    ) 
    {
        this.notificationData = params.get('data');

        if(this.notificationData.image) {
            this.utils.loadImgViaCache(this.notificationData.image).then((path) => this.image = path);
        }

        this.bodyText = this.notificationData.body;
        this.title = this.notificationData.title;
        this.url = this.notificationData.url;
	}

    ionViewDidEnter() {
    }

    // not used, but may be in future
    viewSponsor() {
        if(this.url && this.url.length > 4) {
            this.iab.create(this.url,'_system');
        }
    }

    doTimer() {
    }

    pageDismiss() {
        this.navCtrl.pop();
    }
}
