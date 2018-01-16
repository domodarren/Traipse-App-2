import { Component, ViewChild, ElementRef } from '@angular/core';
import { AlertController, NavController, NavParams, Platform } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseData } from '../../traipse-data.service';
import { ModalAnswer } from '../modal_answer/modal_answer';

@Component({
    selector: 'page-challenge',
    templateUrl: 'challenge.html'
})

export class ChallengePage {
    pageName: string = "ChallengePage";

    challenge: any;
    response: any;
    completedImage: string;
    videoId: string = null;

    showIncorrect: any;
    scoreTimer: any; //used for score changes

    stopId: number;
    tourId: number;
    stopName: string;
    stopTwitter: string;

    isBonus: boolean = false;
    stopsSolved: number;

    image: string = null;
    hintImages: Array<string> = [];

    audioTrack: any = null;

    appWidth: number;
    appHeight: number;
    hintImgHeightRatio: number = 0.30; //controls height of images in hints, as a fraction of total window height

    constructor(
        public alertCtrl: AlertController,
        public navCtrl: NavController,
        public navParams: NavParams,
        public platform: Platform,
        private utils: TraipseUtils,
        private traipseData: TraipseData
    ) {
        this.appWidth = this.utils.getAppWidth();
        this.appHeight = this.utils.getAppHeight();

        this.scoreTimer = null;
        this.showIncorrect = false;
        if(this.navParams.get('isBonus')) {
            this.isBonus = true;
            this.stopsSolved = this.navParams.get('stopsSolved');
        }

        this.stopId = this.navParams.get('stopId');
        this.tourId = this.navParams.get('tourId');
        this.stopName = this.navParams.get('stopName');
        this.stopTwitter = this.navParams.get('stopTwitter');

        if(this.navParams.get('challengeData')) {
            this.challenge = this.decorateChallenge(this.navParams.get('challengeData'));
            console.log('challenge',this.challenge);
        } else {
            console.log('no challenge data passed, will cause problems');
        }
        //console.log(this.challenge);

        if(this.challenge.youtube && this.challenge.youtube.length > 0) {
            this.videoId = this.challenge.youtube;
        }

        if(this.challenge.audio) {
            this.audioTrack = {
                src: this.challenge.audio,
                preload: 'metadata'
            };
        }

        if(this.challenge.image) {
            this.utils.loadImgViaCache(this.challenge.image).then((path) => this.image = path);
        }

        if(this.navParams.get('completedImage')) {
            this.completedImage = this.navParams.get('completedImage');
            console.log('got completedImage',this.completedImage);
        }

        for(let i=0; i<this.challenge.hints.length; i++) {
            let hint = this.challenge.hints[i];
            if(hint.image) {
                this.utils.loadImgViaCache(hint.image).then((path) => {
                    this.hintImages[i] = path; 

                    console.log(this.hintImages);
                });
            }
        }

        this.response = {
            'answer': ''
        }
    }

    ionViewDidEnter() {
        this.traipseData.timestampChallenge(this.challenge.id, this.stopId, this.tourId);

        // activate any hints that should be revealed - different for bonus v. stop challenge
        if(this.isBonus) { 
            for(let i=0; i<this.stopsSolved; i++) {
                this.challenge.hints[i].status = 'active';
                this.challenge.hints_left--;
            }
        } else {
            let usedHints = this.traipseData.getUsedHints();
            for(let h of this.challenge.hints) {
                if(usedHints.indexOf(h.id) != -1) {
                    h.status = 'active';

                    let candidatePoints = this.challenge.points - this.challenge.points_per_hint;
                    if(candidatePoints < 0) candidatePoints = 0;

                    this.updatePoints(candidatePoints);
                    this.challenge.hints_left--;
                }
            }
        }
    }

    //*****************
    useHint() {
        //activate the next hint
        for(let i=0; i<this.challenge.hints.length; i++) {
            if (this.challenge.hints[i].status != 'active') {
                this.challenge.hints[i].status = 'active';

                //reduce score
                let candidatePoints = this.challenge.points - this.challenge.points_per_hint;
                if(candidatePoints < 0) candidatePoints = 0;

                this.updatePoints(candidatePoints);

                // tell data store about it
                this.traipseData.useHint(this.challenge.hints[i].id);

                break;
            }
        }

        this.challenge.hints_left--;
    }

    private getHintAudioTrack(hint) {
        return {
            src: hint.audio,
            preload: 'metadata'
        };
    }

    //*****************
    updatePoints(points) {
        //function could be improved on as it can sometimes dip below the value and then back up

        //change to this points right away (to make sure score reflects even if animation isn't done yet)
        this.challenge.points = points;

        //clear timer
        this.clearScoreTimer();

        this.scoreTimer = setInterval(() => {
            var points = Math.floor(this.challenge.points_shown + ((this.challenge.points - this.challenge.points_shown) / 10));

            //close enough, stop timer and set to final score
            if (points > this.challenge.points - 5 && points < this.challenge.points + 5) {
                points = this.challenge.points;

                this.clearScoreTimer();
            }

            this.challenge.points_shown = points;
        }, 30);
    }

    //*****************
    clearScoreTimer() {
        if (this.scoreTimer) {clearInterval(this.scoreTimer);}
    }

    //*****************
    giveUp() {
        //show modal asking if they really want to give up and informing them that they can continue at a later date
    }

    //*****************
    submit() {
        //did we get it right?
        //for the design page, i'm just going to test against the correct_answer (and not walk through the list of answers)
        let isCorrectAnswer = false;

        let solutionId: number;
        switch(this.challenge.challenge_type) {
            case 'text':
                let ans = this.utils.fixApostrophes(this.response.answer.toLowerCase());
                for(let sol of this.challenge.solutions) {
                    let candidate = this.utils.fixApostrophes(sol.text.toLowerCase());
                    if(candidate == ans) {
                        solutionId = sol.id;
                        isCorrectAnswer = true;
                        break;
                    }
                }
                //if (this.challenge.answers.indexOf(this.response.answer.toLowerCase()) > -1) {isCorrectAnswer = true;}
                break;
        }

        //not correct, show invalid popup and reduce score
        if (!isCorrectAnswer) {
            var buttons = [];
            if (this.challenge.hints_left > 0) {
                buttons.push({
                    text: 'Use Hint',
                    cssClass: 'grey',
                    handler: () => {
                        this.useHint();
                    }
                });
            }

            buttons.push({
                text: 'Try again',
                cssClass: 'secondary',
                handler: () => {
                    //nothing needed to do here
                }
            });

            var alertOptions = {
                title: (this.challenge.hints_left > 0) ? 'Incorrect. Try again.' : 'You never fail until you stop trying.',
                subTitle: (this.challenge.hints_left > 0) ? 'Or use a hint if you’re stuck.' : '',
                enableBackdropDismiss: true, //true is default, added here to remember the variable name to control this
                cssClass: 'primary',
                buttons: buttons
            };

            let confirm = this.alertCtrl.create(alertOptions);
            confirm.present();

            return;
        }

        this.traipseData.solveChallenge(this.challenge.id, solutionId, this.stopId, this.tourId);
        // also set stop as 'visited' once challenge is solved
        this.traipseData.visitStop(this.stopId);

        let showBonus = false;
        if(this.tourId && !this.isBonus) showBonus = true;

        //show answer modal
        //this.navCtrl.pop();
        let currentView = this.navCtrl.getActive();

        this.navCtrl.push(ModalAnswer, {
            challengeId: this.challenge.id,
            correctAnswer: this.challenge.correct_answer,
            explanation: this.challenge.success_text,
            isCorrect: true,
            pointsEarned: this.challenge.points,
            showBonusButton: showBonus,
            showRating: false,
            stopId: this.stopId,
            tourId: this.tourId,
            stopName: this.stopName,
            stopTwitter: this.stopTwitter,
            completedImage: this.completedImage
        }).then(() => {
            // this *should* keep this page from disappearing before the next page is displayed
            this.navCtrl.removeView(currentView);
        });
    }

    private decorateChallenge(c: any) {
        // first remove all 'bonus' hints from non-bonus challenges
        if(!this.isBonus) {
            let remove = [];
            for(let i=0;i<c.hints.length;i++) {
                if(c.hints[i].bonus) remove.push(i);
            }
            remove.forEach((i) => {
                c.hints.splice(i,1);
            });
        }
        
        // now add extra fields
        c.points_per_hint = (this.isBonus) ? 0 : 2;
        if(!c.difficulty) {
            c.difficulty = 1;
        }
        let points = (this.isBonus) ? 25 : c.difficulty*2;
        c.points = points;
        c.points_shown = points;
        for(let i=0;i<c.hints.length;i++) {
            c.hints[i].status = 'inactive';
            if(c.hints[i].audio) {
                c.hints[i].audio = this.getHintAudioTrack(c.hints[i]);
            }
        }

        c.hints_left = c.hints.length;

        // sort solutions by ID - lower IDs should be the correct answer we want displayed
        c.solutions.sort((a,b) => {
            if(a.id < b.id) {
                return -1;
            } else if(a.id > b.id) {
                return 1;
            } else {
                return 0;
            }
        });
        c.answers = [];
        for(let i=0;i<c.solutions.length;i++) {
            c.answers.push(c.solutions[i].text);
            if(c.solutions[i].correct) {
                c.correct_answer = c.solutions[i].text;
                break; // stop with first correct answer
            }
        }

            /*
        if(this.completedImage) {
            c.images = [];
            c.images[0] = this.completedImage;
        }
             */

        return c;
    }

    onTrackFinished(e) {
        console.log('track finished',e);
    }
}
