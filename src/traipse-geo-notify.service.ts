import { Platform } from 'ionic-angular';
import { Injectable, Inject } from '@angular/core';
import { EnvVariables } from './app/environments/environments.token';
import { TraipseGeo } from './traipse-geo.service';
import { LocalNotifications } from '@ionic-native/local-notifications';
import { HaversineService, GeoCoord } from 'ng2-haversine';
import { Subscription } from 'rxjs/Subscription';

@Injectable()
export class TraipseGeoNotify {
    notifications: Array<any>;
    lastCheck: number = -1;
    checkInterval: number = 30000; //ms between location checks- so we don't overdo it 
                                   //if the user is changing position quickly
    geoSub: Subscription;

    constructor(
        @Inject(EnvVariables) public env,
        platform: Platform,
        private traipseGeo: TraipseGeo,
        private hvService: HaversineService,
        private localNotifications: LocalNotifications
    ) {
        platform.ready().then(() => {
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
            if(now > this.lastCheck+this.checkInterval) {
                this.lastCheck = now;
                this.processCoords(data['coords']);
            }
        });
    }

    private processCoords(coords: any) {
        for(let n of this.notifications) {
            let nPosition: GeoCoord = {
                latitude: n.lat,
                longitude: n.lng
            };

            let myPosition: GeoCoord = {
                latitude: coords.latitude,
                longitude: coords.longitude
            };

            let dist = this.hvService.getDistanceInMeters(myPosition, nPosition);
            if(dist < n.radius) {
                // generate a local notification
                console.log('Close enough to notify!',n);

                let now = new Date().getTime();
                let start = n.start_time*1000; //convert to ms
                let end = n.stop_time*1000;
                if(start < now && now < end) {
                    // within the time window
                    this.localNotifications.schedule({
                        id: n.id,
                        text: n.title,
                        data: n
                    });
                    //TODO: may want/need to specify additional fields...
                }
            }
        }
    }

}
