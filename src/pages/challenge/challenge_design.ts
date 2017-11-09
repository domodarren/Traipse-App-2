import { Component } from '@angular/core';
import { AlertController, ModalController, NavController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

import { ModalAnswer } from '../modal_answer/modal_answer_design';

@Component({
    selector: 'page-challenge',
    templateUrl: 'challenge.html'
})

//********************************************
export class ChallengePage {
    challenge: any;
    response: any;
    images: any;

    showIncorrect: any;
    scoreTimer: any; //used for score changes

    constructor(
        public alertCtrl: AlertController,
        public modalCtrl: ModalController,
        public navCtrl: NavController,
        private utils: TraipseUtils,
    ) {
        this.scoreTimer = null;

        this.showIncorrect = false;

        this.challenge = {
            'challenge_type': 'text',
            'question': '<p>When in Rome, add as the Romans do. When in Arabia, subtract as the Arabs do.</p><p>The total is your answer.</p><p><strong>Enter 1676 for the correct answer.</strong></p>',
            'points': 1275,
            'points_shown': 1275, //will start the same but use animation to change to the points
            'answers': [1676], //not show in the template, but a list of possible answers
            'correct_answer': '1676', //what to show on the template for the answer
            'explanation': '<p>The house announces its construction date in Roman numerals: 1891; and its address in Arabic numerals: 215.</p><p>Subtract 215 from 1891 and you get 1676.</p><p>Think about what it would be like to live in a castle, and move on to your next stop.</p>',
//            'is_correct': true,
//            'points_earned': 35,
//            'show_bonus_button': true

            'points_per_hint': 225, //here or part of the hints array
            'hints_left': 2,
            'hints': [
                {'body':'In order to solve this challenge, you will need to utilize your math skills.', 'status':'inactive'},
                {'body':'Look for old dates.', 'status':'inactive'}
            ],

            'images': [
                {'url':'assets/images/placeholder/stop_001.jpg', 'width':320, 'height':240},
                {'url':'assets/images/placeholder/stop_002.jpg', 'width':320, 'height':240},
                {'url':'assets/images/placeholder/stop_003.jpg', 'width':320, 'height':240}
            ],
        };

		this.images = [
			{'url':'assets/images/placeholder/stop_001.jpg', 'width':320, 'height':240},
			{'url':'assets/images/placeholder/stop_002.jpg', 'width':320, 'height':240},
			{'url':'assets/images/placeholder/stop_003.jpg', 'width':320, 'height':240}
		];

        this.response = {
            'answer': ''
        }
    }

    //*****************
    useHint() {
        //activate the next hint
        for(var i=0; i<this.challenge.hints.length; i++) {
            if (this.challenge.hints[i].status != 'active') {
                this.challenge.hints[i].status = 'active';

                //reduce score
                this.updatePoints(this.challenge.points - this.challenge.points_per_hint);

                break;
            }
        }

        this.challenge.hints_left--;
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

        switch(this.challenge.type) {
            case 'input':
                if (this.response.answer == this.challenge.correct_answer) {isCorrectAnswer = true;}
                break;
        }

        //not correct, show invalid popup and reduce score
        if (!isCorrectAnswer) {
            //reduce score (not sure if darren wants to do this or not)
            if (this.challenge.points > 100) {this.updatePoints(this.challenge.points - 100);}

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

        //show answer modal
        let myModal = this.modalCtrl.create(ModalAnswer, {
            'correctAnswer': this.challenge.correct_Answer,
            'explanation': this.challenge.explanation,
            'isCorrect': true,
            'pointsEarned': this.challenge.points,
            'showBonusButton': true
        });
        myModal.present();
    }
}
