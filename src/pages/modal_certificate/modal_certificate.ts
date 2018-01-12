import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseData } from '../../traipse-data.service';

@Component({
	selector: 'modal-certificate',
	templateUrl: 'modal_certificate.html'
})

export class ModalCertificate {
    pageName: string = "ModalCertificate";

    rating: number = 0;
    showRating: boolean = false;

    tourCount: number = null;
    score: number = 0;
    numberOfStops: number = 0;
    tourName: string = null;

    showLeaderboard: boolean = false;
    leaderboardPosition: number = 0;

    areaName: string = null;

    constructor(
        private navCtrl: NavController,
        private params: NavParams,
        private viewCtrl: ViewController,
        private utils: TraipseUtils,
        private traipseData: TraipseData
    ) {
        this.tourCount = this.params.get('tourCount');
        this.score = this.params.get('score');
        this.numberOfStops = this.params.get('numberOfStops');
        this.tourName = this.params.get('tourName');

        this.traipseData.getAreaMeta(this.traipseData.getCurrentAreaId()).then((meta) => {
            this.areaName = meta.name;
        });
	}

    dismiss() {
        this.viewCtrl.dismiss();
    }

    shareTwitter() {
        this.viewCtrl.dismiss({
            share: 'twitter'
        });
    }
    shareFacebook() {
        this.viewCtrl.dismiss({
            share: 'fb'
        });
    }
}
