import { Component, Inject } from '@angular/core';
import { NavController, NavParams, Platform, LoadingController } from 'ionic-angular';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { SocialSharing } from '@ionic-native/social-sharing';

import { TraipseData } from '../../traipse-data.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';

import { StopDetailPage } from '../stop_detail/stop_detail';
import { TourPage } from '../tour/tour';
import { AccountPage } from '../account/account';

@Component({
    selector: 'page-tour_detail',
    templateUrl: 'tour_detail.html'
})

export class TourDetailPage {
    pageName: string = "TourDetailPage";

    fromStopPage: boolean = false;
    showRating: boolean = false;

    showShareFB: boolean = false;
    showShareTwitter: boolean = false;

    tourId: number;
    tour: any = null;
    area: any;
    locations: Array<any> = null;

    stopDetailPage: any;
    tourPage: any;
    accountPage: any;

    loggedIn: boolean;

    tourImage: string = null;
    sponsorImage: string = null;
    tourGalleryImages: Array<string> = [];

    constructor(
        public navCtrl: NavController, 
        public navParams: NavParams,
        public traipseData: TraipseData, 
        public traipseUser: TraipseUser, 
        public utils: TraipseUtils,
        public platform: Platform,
        public loadingCtrl: LoadingController, 
        private iab: InAppBrowser,
        private social: SocialSharing
    ) {
        this.stopDetailPage = StopDetailPage;
        this.tourPage = TourPage;
        this.accountPage = AccountPage;

        if(typeof navParams.get('id') == 'number') {
            this.tourId = navParams.get('id');
            console.log('tour id',this.tourId);
        } else {
            console.log('no tour ID passed to tour detail...');
            return;
        }

        if(navParams.get('fromStop')) {
            this.fromStopPage = true;
        }

        this.traipseData.getTour(this.tourId).then(tour => {
            console.log('tour data',tour);
            this.tour = tour;
            this.tour['status'] = 'ready';

            let visited = this.traipseData.getVisitedStops();
            this.tour['locations'].map(l => {
                if(visited.indexOf(l) != -1) {
                    this.tour['status'] = 'in_progress';
                }
            });

            this.populateLocations();

            this.traipseData.getAreaMeta(tour['area']).then(area => {
                this.area = area;
            });

            this.utils.loadImgViaCache(this.tour.image).then((path) => this.tourImage = path);
            if(this.tour.sponsor_image) {
                this.utils.loadImgViaCache(this.tour.sponsor_image).then((path) => this.sponsorImage = path);
            }
            if(this.tour.gallery_images && this.tour.gallery_images.length > 0) {
                for(let i=0; i<this.tour.gallery_images.length; i++) {
                    let img = this.tour.gallery_images[i];
                    this.utils.loadImgViaCache(img).then((path) => this.tourGalleryImages[i] = path);
                }
            }
        });
        
        // disable twitter button if twitter sharing isn't available
        this.social.canShareVia(this.utils.getSharingAppName('twitter')).then(() => {
            this.showShareTwitter = true;
        }).catch(() => {
            this.showShareTwitter = (this.platform.is('cordova')) ? false : true;
        });
        
        // disable fb button if fb sharing isn't available
        this.social.canShareVia(this.utils.getSharingAppName('facebook')).then(() => {
            this.showShareFB = true;
        }).catch(() => {
            this.showShareFB = (this.platform.is('cordova')) ? false : true;
        });
    }

    ionViewWillEnter() {
        this.traipseUser.isLoggedIn().then((status) => {
            this.loggedIn = status;
        });
    }

    // check out the nice (terrible?) use of Array.map()
    populateLocations() {
        let that = this;
        let list = [];
        this.tour['locations'].map(function(locId) {
            that.traipseData.getStop(locId).then(loc => {
                if(loc) {
                    list.push(loc)
                }
            });
        });

        this.locations = list;
    }

    // open stop detail page
    showStop(stopId: number) {
        if(this.fromStopPage) return;

        this.navCtrl.push(this.stopDetailPage, {
            stopId: stopId,
            fromTourDetail: true
        });
    }

    // start the tour
    startTour(tourId: number) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Starting tour'
        });
        loading.present();

        this.navCtrl.popToRoot();
        this.navCtrl.push(this.tourPage, {
            id: tourId
        }).then(() => loading.dismiss());
    }

    postToTwitter() {
        this.socialShare('twitter');
    }

    postToFacebook() {
        this.socialShare('facebook');
    }

    private socialShare(shareType: string) {
        let shareUrl = this.utils.getApiEndpoint()+'/content/tour/'+this.tourId;
        let shareMessage = 'Check out this Traipse tour! '+this.tour.name;
        if(shareType == 'twitter') {
            shareMessage = shareMessage + ' @TraipseApp';
        } 

        shareMessage = shareMessage + "\n" + shareUrl;

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Sharing'
        });
        loading.present();

        console.log('>>> going to share '+shareUrl+' on '+shareType);
        this.social.shareVia(this.utils.getSharingAppName(shareType), shareMessage, null, null)
            .then(() => {
                loading.dismiss();

                this.traipseData.logSocialShare(
                    shareType,
                    null,
                    null, 
                    this.tourId,
                    null
                )
                    .then((status) => {
                        console.log('>>> '+shareType+' tour_detail share logged successfully');
                    })
                    .catch((err) => {
                        console.log('>>> '+shareType+' tour_detail share successful but NO API log!',err);
                    });
            })
            .catch((err) => {
                loading.dismiss();
                console.log('>>> '+shareType+' tour_detail share error: '+err);
            });
    }

    // show sponsor details
    viewSponsor() {
    }

    goLogin() {
        this.navCtrl.push(this.accountPage);
    }
    
    reportProblem() {
        this.iab.create('mailto:darren@traipse.co?subject=Problem with '+this.tour['name_clean']+'(id '+this.tour['id']+')','_system');
    }

}
