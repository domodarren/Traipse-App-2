import { Component, Inject } from '@angular/core';
import { AlertController, NavController, NavParams, Platform, LoadingController } from 'ionic-angular';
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
    isCustomTour: boolean = false;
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
        private social: SocialSharing,
        private alertCtrl: AlertController
    ) {
        this.stopDetailPage = StopDetailPage;
        this.tourPage = TourPage;
        this.accountPage = AccountPage;

        if(typeof this.navParams.get('id') == 'number') {
            this.tourId = navParams.get('id');
            console.log('tour id',this.tourId);
        } else if(typeof this.navParams.get('customId') == 'number') {
            this.tourId = this.navParams.get('customId');
            this.isCustomTour = true;
            console.log('CUSTOM tour id',this.tourId);
        } else {
            console.log('no tour ID passed to tour detail...');
            return;
        }

        if(this.navParams.get('fromStop')) {
            this.fromStopPage = true;
        }

        this.fetchTour().then(tour => {
            console.log('tour data',tour);
            this.tour = tour;
            this.tour['status'] = 'ready';

            let visited = this.traipseData.getVisitedStops();
            this.tour['locations'].map(l => {
                if(visited.indexOf(l) != -1) {
                    this.tour['status'] = 'in_progress';
                }
            });

            if(this.traipseData.getCompletedTours().indexOf(this.tour['id']) != -1) {
                this.tour['status'] = 'completed';
            }

            this.populateLocations();

            this.traipseData.getAreaMeta(tour['area']).then(area => {
                this.area = area;
            });

            this.utils.loadImgViaCache(this.tour.image).then((path) => this.tourImage = path);
            if(this.tour.sponsor_image) {
                this.utils.loadImgViaCache(this.tour.sponsor_image).then((path) => this.sponsorImage = path);
            }
            if(this.tour.gallery_images && this.tour.gallery_images.length > 0) {
                for(let img of this.tour.gallery_images) {
                    this.utils.loadImgViaCache(img).then((path) => this.tourGalleryImages.push(path));
                }
            }
        });
        
        // disable twitter button if twitter sharing isn't available
        this.social.canShareVia(this.utils.getSharingAppName('twitter')).then(() => {
            this.showShareTwitter = true;
        }).catch(() => {
            // show anyway if we're not running in cordova, for dev work in browser environment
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
        /*
        this.traipseUser.isLoggedIn().then((status) => {
            this.loggedIn = status;
        });
         */
        this.loggedIn = this.traipseUser.isLoggedInSync();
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

        let data = {
        };
        if(this.isCustomTour) {
            data['customId'] = this.tourId;
        } else {
            data['id'] = this.tourId;
        }

        if(this.tour['status'] == 'completed') {
            data['suppressCompleted'] = true; //since we already know we're done, don't re-display congrats modal
        }

        this.navCtrl.popToRoot();
        this.navCtrl.push(this.tourPage, data).then(() => loading.dismiss());
    }

    postToTwitter() {
        this.socialShare('twitter');
    }

    postToFacebook() {
        this.socialShare('facebook');
    }

    private socialShare(shareType: string) {
        let shareUrl;
        let shareMessage;
        if(this.isCustomTour) {
            shareUrl = this.utils.getApiEndpoint()+'/content/custom_traipse/'+this.tourId;
            shareMessage = 'Check out my custom Traipse tour! '+this.tour.name;
        } else {
            shareUrl = this.utils.getApiEndpoint()+'/content/tour/'+this.tourId;
            shareMessage = 'Check out the Traipse tour I\'m working on! '+this.tour.name;
        }

        if(shareType == 'twitter') {
            shareMessage = shareMessage + ' @GoTraipse';
        } 

        shareMessage = shareMessage + "\n" + shareUrl;

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Sharing'
        });
        loading.present();

        let handleShareResult = () => {
            this.traipseData.logSocialShare(
                shareType,
                null,
                null, 
                (this.isCustomTour) ? null : this.tourId,
                (this.isCustomTour) ? this.tourId : null
            )
                .then((status) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' tour_detail ' + (this.isCustomTour)?'custom ':'' + 'share logged successfully');
                })
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+' tour_detail ' + (this.isCustomTour)?'custom ':'' + 'share successful but NO API log!',err);
                });
        };
            
        console.log('>>> going to share '+shareUrl+' on '+shareType);
        if(shareType == 'facebook') {
            this.social.shareViaFacebook(shareMessage, null, null)
                .then(handleShareResult)
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+ (this.isCustomTour)?' custom':'' + ' tour_detail share error: '+err);
                });
        } else if(shareType == 'twitter') {
            this.social.shareViaTwitter(shareMessage, null, null)
                .then(handleShareResult)
                .catch((err) => {
                    loading.dismiss();
                    console.log('>>> '+shareType+ (this.isCustomTour)?' custom':'' + ' tour_detail share error: '+err);
                });
        }
    }

    // show sponsor details
    viewSponsor() {
    }

    goLogin() {
        this.navCtrl.push(this.accountPage);
    }
    
    reportProblem() {
        this.iab.create('mailto:info@traipse.co?subject=Problem with '+this.tour['name_clean']+'(id '+this.tour['id']+')','_system');
    }

    askDeleteCustomTour() {
        let buttons = [
            {
                text: 'Yes',
                cssClass: 'secondary',
                handler: () => {
                    this.confirmDeleteCustomTour()
                }
            },
            {
                text: 'No',
                cssClass: 'grey',
                role: 'cancel',
                handler: () => {
                    // don't do anything
                }
            }
        ];

        var alertOptions = {
            title: 'Delete this tour?',
            subTitle: 'This custom tour will be removed from your account, but you will still get credit for any stops you have solved. This action cannot be undone.',
            enableBackdropDismiss: true, 
            cssClass: 'primary',
            buttons: buttons
        };

        this.alertCtrl.create(alertOptions).present();
    }

    confirmDeleteCustomTour() {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Deleting custom tour'
        });
        loading.present();

        this.traipseData.deleteCustomTraipse(this.tourId).then(() => {
            loading.dismiss();

            let msg = this.loadingCtrl.create({
                spinner: 'dots',
                content: 'Custom tour deleted!'
            });
            msg.present();
            setTimeout(() => {
                msg.dismiss();
            }, 3000);

            this.navCtrl.pop();
        }).catch((err) => {
            console.log('delete failed!');
            loading.dismiss();

            let msg = this.loadingCtrl.create({
                spinner: 'dots',
                content: 'Delete failed!'
            });
            msg.present();
            setTimeout(() => {
                msg.dismiss();
            }, 3000);
        });
    }

    // used to get the right tour data - custom or regular tour
    private fetchTour(): Promise<any> {
        return new Promise((resolve,reject) => {
            if(this.isCustomTour) {
                this.traipseData.getCustomTraipse(this.tourId).then((tour) => {
                    if(!tour.image) {
                        this.traipseData.getAreaMeta(this.traipseData.getCurrentAreaId()).then((meta) => {
                            console.log('found area metadata: '+meta);
                            tour.image = meta.intro_image; //show image for area

                            tour.name_clean = tour.name;
                            resolve(tour);
                        });
                    } 
                });
            } else {
                this.traipseData.getTour(this.tourId).then((tour) => resolve(tour));
            }
        });
    }

}
