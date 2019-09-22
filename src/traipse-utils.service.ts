import { Injectable, Inject } from '@angular/core';
import { Headers } from '@angular/http';
import { File } from '@ionic-native/file';
import { ImageLoader } from 'ionic-image-loader';
import { TraipseData } from './traipse-data.service';

import { EnvVariables } from './app/environments/environments.token';

declare const navigator: any;
declare const window: any;

@Injectable()
export class TraipseUtils {
    constructor(
        private imgLoader: ImageLoader,
        private file: File,
        @Inject(EnvVariables) private env
    ) {
    }

    // work-around for the injection problems EnvVariables has in some modules
    getApiEndpoint() {
        return this.env.apiEndpoint;
    }

    // time is in decimal hours (i.e., 0.75, 1.5, etc)
    formatTime(time) {
        // convert to minutes
        time = Math.ceil(time*60);

        //round to nearest 15 minute mark
        time = Math.round(time / 15) * 15;

        let label = '';

        let hours = time / 60; //Math.floor(time / 60);
        let minutes = (time % 60); //ignore any hours

        if (hours >= 1) {
            //hours
            label = "" + hours + ' hour';
            label += (hours == 1) ? '' : 's';
        } else {
            //minutes
            label = "" + minutes + ' minute';
            label += (minutes == 1) ? '' : 's';
        }

        return label;
    }

    formatCssBackgroundUrl(url) {
        return "url('" + url + "')";
    }

    formatCssBackgroundUrlDbg(url,idx) {
        console.log('formatCss index',idx);
        console.log('formatCss url',url);
        return this.formatCssBackgroundUrl(url);
    }

    loadImgViaCache(url) {
        if(url.match(/^assets.*missing\.png$/)) {
            url = this.file.applicationDirectory+'www/'+url;
		}

		return Promise.resolve(url);
		
		// ionic-image-loader doesn't seem to work, commenting out
        //return this.imgLoader.getImagePath(url).then((path) => path);
    }

    formatOrdinal(number) {
        //https://stackoverflow.com/questions/13627308/add-st-nd-rd-and-th-ordinal-suffix-to-a-number
        let suffix = ['th', 'st', 'nd', 'rd'];
        let v = number % 100;

        return this.humanizeNumber(number) + (suffix[(v-20)%10] || suffix[v] || suffix[0]);
    }

    //*** start functions used in custom traipse screens
    formatDifficulty(difficulty) {
        let hasMin = (difficulty.min !== null) ? true : false;
        let hasMax = (difficulty.max !== null) ? true : false;

        if (!hasMin && !hasMax) {
            return ''; //shouldn't get here
        } else if (!hasMin) {
            return 'Difficulty ' + difficulty.max + ' or less';
        } else if (!hasMax) {
            return 'Difficulty ' + difficulty.min + ' or greater';
        } else if (Math.abs(difficulty.max - difficulty.min) == 1) {
            //has both but only 1 apart
            return 'Difficulty ' + difficulty.min + ' or ' + difficulty.max;
        } else {
            //has both
            return 'Difficulty from ' + difficulty.min + ' to ' + difficulty.max;
        }
    }

    formatDuration(duration) {
        let hasMin = (duration.min !== null) ? true : false;
        let hasMax = (duration.max !== null) ? true : false;

        if (!hasMin && !hasMax) {
            return ''; //shouldn't get here
        } else if (!hasMin) {
            return '< ' + this.formatTime(duration.max);
        } else if (!hasMax) {
            return '> ' + this.formatTime(duration.min);
        } else {
            //has both
            return this.formatTime(duration.min) + ' - ' + this.formatTime(duration.max);
        }
    }
    //*** end custom traipse screen functions

    humanizeNumber(number) {
        //https://stackoverflow.com/questions/40661634/formatting-a-number-to-have-commas-at-every-1000-factor
        return (number).toLocaleString('en');
    }

    postHeaders() {
        let headers = new Headers();
        headers.append('Content-Type', 'application/x-www-form-urlencoded');
        return headers;
    }

    // custom conversion of an array to POST array parameters 
    postArrayString(fieldName: string, input: Array<any>): string {
        let output = '';
        for(let item of input) {
            output += fieldName + '[]=' + item.toString() + '&';
        }

        // omit final trailing '&' in return
        return output.substr(0,output.length-1);
    }

    // parses stop availability array into human-readable hours
    formatAvailability(avail: any) {
        let day_names = ['Sun','Mon','Tues','Wed','Thurs','Fri','Sat'];

        // produce availability text block from array data
        function parseTime(t) {
            let suffix;
            let parts = t.split(':');
            parts[0] = parseInt(parts[0]);
            if(parts[0] >= 12) {
                suffix = "PM";
            } else {
                suffix = "AM";
            }
            if(parts[0] > 12) {
                parts[0] = parts[0]-12;
            }
            if(parts[0] == 0) {
                parts[0] = 12;
            }
            return parts[0].toString()+":"+parts[1]+suffix;
        }

        // turns the availability data arrays into human-friendly text!
        function generateAvailability(avail) {
            let consolidated = [];//for collapsing days/hours into something good for presentation
    
            //subroutine for updating the consolidated array...
            function updateConsolidated(day,times) {
                //add this day/time set to consolidated, either as new 
                //or update existing
                for(let i=0;i<consolidated.length;i++) {
                    //JSON.stringify hack to check array equality will work in this case,
                    //but isn't a good general practice!
                    if(JSON.stringify(consolidated[i].times) == JSON.stringify(times)) {
                        consolidated[i].days.push(day);
                        consolidated[i].days.sort();
                        return;//stop now
                    }
                }
                //not found, so add
                consolidated.push({times: times, days: [day]});
            }
    
            for(let i=0;i<avail.length;i++) {
                updateConsolidated(avail[i][0],avail[i].slice(1));
            }
    
            // sort into day-of-week order based on first day in each element
            consolidated.sort(function(a,b) {
                if(a.days[0] < b.days[0]) return -1;
                if(a.days[0] > b.days[0]) return 1;
                return 0;
            });
    
            // now collapse again based on *days*
            let to_remove = [];
            for(let i=consolidated.length-1; i>0; i--) {
                if(consolidated[i-1] && (JSON.stringify(consolidated[i].days) == JSON.stringify(consolidated[i-1].days))) {
                    // collapse together
                    consolidated[i-1].times = consolidated[i-1].times.concat(consolidated[i].times);
                    to_remove.push(i);
                }
            }
    
            // finally, splice out extra elements
            for(let i=0; i<to_remove.length; i++) {
                consolidated.splice(to_remove[i],1);
            }
    
            // final out text var
            let out = "";
            for(let i=0;i<consolidated.length;i++) {
                let last_day = -999;
                for(let j=0;j<consolidated[i].days.length;j++) {
                    let day = consolidated[i].days[j];
                    // make day text
                    if(j==0) { //start
                        out = out + day_names[day] + "-"; //ASSUMES next day will be sequential to start
                    } else if(day == last_day+1) {
                        //nothing
                    } else { 
                        //let out_save = out.substring(0,out.length-1);
                        out = out + day_names[consolidated[i].days[j-1]] + "," + day_names[day] + "-"; //not sequential, remove '-' and replace with ',<next_day>-'
                    }
                    last_day = day;
                }
    
                //if last day was sequential, add to out (after '-')
                if(consolidated[i].days[consolidated[i].days.length-2] == last_day-1) {
                    out = out + day_names[consolidated[i].days[consolidated[i].days.length-1]];
                } else {
                    //remove trailing '-'
                    out = out.substring(0,out.length-1);
                }

                out = out + ": ";
    
                //parse times
                for(let j=0;j<consolidated[i].times.length;j++) {
                    out = out + parseTime(consolidated[i].times[j]);
                    if(j%2 == 1) {
                        out = out + ", ";
                    } else {
                        out = out+"-";
                    }
                }
    
                //remove trailing ", "
                out = out.substring(0,out.length-2);
                //add <br /> to separate next day
                out = out + "<br />";
            }
    
            //remove trailing "<br />"
            out = out.substring(0,out.length-6);
        
            return out;
        }

        return generateAvailability(avail);
    }

    // works out completion status of tours and proper sorting
    //
    // note: passing in a traipseData instance, because injecting it in the 
    // constructor causes circular dep. problems
    calcAllTourStatus(tours: any, dataProvider: TraipseData): Promise<any> {
        if(!tours) return Promise.reject('no_tours');
        
        let pList = [];
        for(let i=0; i<tours.length; i++) {
            pList.push(this.calcSingleTourStatus(tours[i], dataProvider).then((tour) => {
                tours[i] = tour;
            }));
        }

        return Promise.all(pList).then((vals) => {
            tours.sort(function(a,b) {
                if(a.status == 'in_progress' && b.status == 'in_progress') {
                    if(a.completed == b.completed) {
                        return 0;
                    } else if(a.completed < b.completed) {
                        return 1;
                    } else {
                        return -1;
                    }
                } else if(a.status == b.status) {
                    return 0;
                } else if(a.status == 'in_progress' && b.status != 'in_progress') {
                    return -1;
                } else if(b.status == 'in_progress') {
                    return 1;
                } else if(a.status == 'ready' && b.status != 'ready') {
                    return -1;
                } else if(b.status == 'ready') {
                    return 1;
                } else {
                    return 0;
                }
            });

            return tours;
        }).catch((err) => {
            console.log('problem calculating tours status!',err);
            return [];
        });

    }

    calcSingleTourStatus(tour: any, dataProvider: TraipseData): Promise<any> {
        let stopCount = tour.locations.length;
        let challengeList = [];
        let pList = [];
        let solvedCount = 0;
        let solvedList = dataProvider.getSolvedChallenges();

        if(tour.challenge && !tour.challenge.disabled) {
            challengeList.push(tour.challenge.id);
            tour.bonusChallengeId = tour.challenge.id;
        }

        for(let stopId of tour.locations) {
            //console.log('getting data for stopId',stopId);
            pList.push(dataProvider.getStop(stopId).then((data: any) => {
                if(!data) {
                    //console.log('got a null stop for',stopId);
                    stopCount--; //remove any nulls
                } else if(data.challenges && data.challenges.length > 0) {
                    let hints = [];
                    
                    let challengeResult: any = null;
                    // look for the right challenge - answered or not
                    for(let c of data.challenges) {
                        let resultIsPrimary = false;
                        if(c.tour_id == tour.id) {
                            // this is our challenge
                            challengeResult = c;
                            break;
                        }

                        if(c.tour_id || c.tour_id == 0) { 
                            //other tour-specific challenges are ignored
                            continue;
                        }

                        // keep this one regardless of other status - but don't replace a primary
                        // result with a non-primary result, unless the non-primary has been answered
                        if(!resultIsPrimary) {
                            challengeResult = c;
                        }
                        if(c.primary) {
                            resultIsPrimary = true;
                        }
                        if(solvedList.indexOf(c.id) != -1) {
                            challengeResult = c; //answered, so keep it and stop 
                                                 //regardless of primary/non-primary status
                            break;
                        }
                    }

                    if(challengeResult == null) {
                        stopCount--; //this stop has no challenges, so is meaningless
                                     //in the tour scoring - decrement the count and skip the rest
                    } else {
                        for(let hintId of challengeResult.hints.map((elem) => elem.id)) {
                            hints.push(hintId);
                        }
                        challengeList.push({
                            id: challengeResult.id,
                            stopId: stopId,
                            difficulty: challengeResult.difficulty,
                            hints: hints
                        });
                    }
                }
            }));
        }

        return Promise.all(pList)
            .then((vals) => {
                // we have all the challenges now
                tour.solvedIds = [];
                for(let cId of challengeList.map((elem) => elem.id)) {
                    if(solvedList.indexOf(cId) != -1) {
                        solvedCount++;
                        tour.solvedIds.push(cId);
                    }
                }

                tour.solvedCount = solvedCount;
                tour.stopCount = stopCount;
                tour.challengeList = challengeList;

                if(solvedCount == 0) {
                    tour.status = 'ready';
                    tour.completed = 0;
                } else if(solvedCount > 0 && solvedCount < stopCount) {
                    tour.status = 'in_progress';
                    tour.completed = Math.floor((solvedCount/stopCount)*100);
                } else if(solvedCount == stopCount) {
                    tour.status = 'completed';
                    tour.completed = 100;
                    dataProvider.addCompletedTour(tour.id);
                    console.log('added completed tour',tour.id);
                }

                return tour;
            });
    }

    calcTourScoreFromId(tourId: number, dataProvider: TraipseData): Promise<any> {
        return new Promise((resolve,reject) => {
            dataProvider.getTour(tourId).then((tour) => {
                this.calcSingleTourStatus(tour, dataProvider).then((updatedTour: any) => {
                    this.calcTourScore(updatedTour, dataProvider).then((score) => {
                        resolve(score);
                    });
                });
            });
        });
    }

    calcTourScore(tourWithStatus: any, dataProvider: TraipseData): Promise<any> {
        return new Promise((resolve,reject) => {
            // calculate score
            let score = 0;
            let solvedList = dataProvider.getSolvedChallenges();
            let hintList = dataProvider.getUsedHints();
   
            if(tourWithStatus.bonusChallengeId && solvedList.indexOf(tourWithStatus.bonusChallengeId) != -1) {
                score += 25; // bonus challenge
            }
  
            tourWithStatus.challengeList.map((elem) => {
                if(solvedList.indexOf(elem.id) != -1) {
                    score += elem.difficulty*2;
 
                    for(let hintId of elem.hints) {
                        if(hintList.indexOf(hintId) != -1) {
                            score -= 2;
                        }
                    }
                }
            });

            resolve(score);
        });
    }

    // encapsulate knowledge of social sharing app strings in one place
    // needed primarily because using 'facebook' actually gets you Facebook Messenger,
    // not the main facebook app
    getSharingAppName(shareType: string) {
        if(shareType == 'facebook') {
            return 'com.facebook.katana';
        } else {
            return shareType;
        }
    }

    // array randomizer
    // works in-place - modifies the passed-in array!
    shuffleArray(array: Array<any>) {
        for (let i = array.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // given a location object, parse the availability info and decide if it's open now (or at a requested time)
    // args: (required) location, (optional) JS Date object of the time to check
    isStopOpen(loc: any, requestedTime: Date = null) {
        // first make sure availability data exists...if it doesn't, assumed to always be available
        if(!loc.availability || loc.availability.length == 0) {
            //console.log('decided that',loc,'is available on initial check');
            return true;
        }

        if(requestedTime == null) {
            requestedTime = new Date();
        }

        let day = requestedTime.getDay();
        let hour = requestedTime.getHours();
        let min = requestedTime.getMinutes();

        console.log(day,hour,min);

        for(let avail of loc.availability) {
            if(avail[0] == day) {
                let startHr = parseInt(avail[1].split(':')[0]);
                let startMin = parseInt(avail[1].split(':')[1]);
                let endHr = parseInt(avail[2].split(':')[0]);
                let endMin = parseInt(avail[2].split(':')[1]);

                if(startHr <= hour) {
                    if(endHr > hour) {
                        //console.log('decided that',loc,'is available due to matched hours');
                        return true;
                    } else if(endHr == hour && (startMin <= min && endMin > min)) {
                        //console.log('decided that',loc,'is available due to matched mins');
                        return true;
                    }
                } 
            }
        }

        //console.log('decided that',loc,'is NOT available');
        return false;
    }

    // make up a friendly-looking date/time stamp, hopefully in the user's locale
    friendlyTimestamp(): string {
        let locale;
        if(navigator && navigator.language) {
            locale = navigator.language;
        } else {
            locale = 'en-US';
            console.log('friendlyTimestamp warning, couldn\'t figure out locale so using default');
        }
        let d = new Date();
        return d.toLocaleString(locale, {hour: 'numeric', minute: '2-digit'});
    }

    // friendly-looking date stamp
    friendlyDatestamp(includeYear: boolean = false): string {
        let locale;
        if(navigator && navigator.language) {
            locale = navigator.language;
        } else {
            locale = 'en-US';
            console.log('friendlyTimestamp warning, couldn\'t figure out locale so using default');
        }
        let d = new Date();
        let params = {month: 'short', day: 'numeric'};
        if(includeYear) {
            params['year'] = 'numeric';
        }
        return d.toLocaleString(locale, params);
    }

    // get the actual current width in pixels
    getAppWidth(): number {
        return window.innerWidth;
    }
    // get the actual current height in pixels
    getAppHeight(): number {
        return window.innerHeight;
    }

    // convert Unicode apostrophe/single-quote chars to plain apostrophe for answer comparisons
    fixApostrophes(str: string): string {
        return str.replace('\u2018',"'").replace('\u2019',"'").replace('\u02BC',"'");
    }
    
}
