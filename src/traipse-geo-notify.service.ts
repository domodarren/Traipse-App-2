import { Platform } from 'ionic-angular';
import { Injectable, Inject } from '@angular/core';
import { EnvVariables } from './app/environments/environments.token';
import { TraipseGeo } from './traipse-geo.service';
import { LocalNotifications } from '@ionic-native/local-notifications';
import { HaversineService, GeoCoord } from 'ng2-haversine';
import { Subscription } from 'rxjs/Subscription';

declare const window:any;

@Injectable()
export class TraipseGeoNotify {
    startTime: number;
    startDelay: number = 60000; //don't do any geo notifications for this many ms after app start

    notifications: Array<any>;
    lastCheck: number = -1;
    checkInterval: number = 30000; //ms between location checks- so we don't overdo it 
                                   //if the user is changing position quickly
    geoSub: Subscription;

    seenNotifications: Array<number> = [];

    constructor(
        @Inject(EnvVariables) public env,
        platform: Platform,
        private traipseGeo: TraipseGeo,
        private hvService: HaversineService,
        private localNotifications: LocalNotifications,
    ) {
        platform.ready().then(() => {
            this.startTime = new Date().getTime();
            console.log('geo-notifier start time set to',this.startTime);
            this.startNotifier();
        });
    }

    // adds a notification to the list, or updates an existing entry if one with this ID is already added
    public add(notification: any) {
        let idx = this.indexById(notification.id);
        if(idx == -1) {
            this.notifications.push(notification);
        } else {
            this.notifications[idx] = notification;
        }
    }

    public remove(notificationId: number) {
        let idx = this.indexById(notificationId);
        if(idx != -1) {
            this.notifications.splice(idx,1);
        }
    }

    public clearAll() {
        this.notifications = [];
    }

    public getNotification(notificationId: number) {
        let idx = this.indexById(notificationId);
        if(idx != -1) {
            return this.notifications[idx];
        }
        return null;
    }

    public getANotification() {
        return this.notifications[0];
    }

    private indexById(id: number) {
        for(let i=0; i<this.notifications.length; i++) {
            if(this.notifications[i].id == id) {
                return i;
            }
        }
        return -1;
    }

    private startNotifier() {
        this.geoSub = this.traipseGeo.watchPosition().subscribe((data) => {
            let now = new Date().getTime();
            if((now > this.startTime+this.startDelay) && (now > this.lastCheck+this.checkInterval)) {
                this.lastCheck = now;
                this.processCoords(data['coords']);
            } 
        });
    }

    private processCoords(coords: any) {
        for(let n of this.notifications) {
            if(this.seenNotifications.indexOf(n.id) != -1) {
                // already seen this, don't bother sending checking the distance or generating the local
                // notification (would be discarded later as a dup anyway)
                return;
            } 

            let nPosition: GeoCoord = {
                latitude: n.lat,
                longitude: n.lng
            };

            let myPosition: GeoCoord = {
                latitude: coords.latitude,
                longitude: coords.longitude
            };

            let dist = this.hvService.getDistanceInMeters(myPosition, nPosition);
            if(dist < n.geofence) {
                // generate a local notification
                let now = new Date().getTime();
                let start:any = false;
                let end:any = false;
                if(n.start_date) {
                    let start_string = n.start_date.replace(/Z$/,'');
                    start = new Date(start_string).getTime(); //convert to ms from timestamp
                } 
                if(n.end_date) {
                    let end_string = n.end_date.replace(/Z$/,'');
                    end = new Date(end_string).getTime();
                }
                if( 
                    ((start && end) && (start < now && now < end)) ||
                    ((start && end===false) && (start < now)) ||
                    ((start===false && end) && (now < end)) ||
                    ((start===false && end===false))
                ) {
                    // within the time window and/or no time window
                    this.seenNotifications.push(n.id);
                    this.localNotifications.schedule({
                        id: n.id,
                        text: n.title,
                        data: n,
                        icon: 'ic_notification'
                        //color: '#46b58a'
                    });
                } else {
                    //console.log('--->outside notifications time window',n.start_date,n.end_date);
                }
            }
        }
    }
}
