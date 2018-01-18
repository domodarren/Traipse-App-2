// this should be run as a before_prepare script - if done that way, it'll drop the right resource
// files into the project root, which will then be copied to the right places by the 
// cordova-plugin-firebase after_prepare script
module.exports = function(ctx) {
    // some config vars
    var config_dir = 'firebase-configs';
    var ios_base_fname = 'GoogleService-Info-%ENV%.plist';
    var android_base_fname = 'google-services-%ENV%.json';
    var platforms = ['ios', 'android']; //before_prepare doesn't give us a platform list, so specify here

    var fs = require('fs-extra');
    //var fs = require('fs');
    var path = require('path');
    var et = ctx.requireCordovaModule('elementtree');

    var configXml = path.join(ctx.opts.projectRoot,'config.xml');
    var xmlData = fs.readFileSync(configXml).toString();
    var eTree = et.parse(xmlData);
    var pkgName = eTree.getroot().attrib.id;
    var appName = eTree.findtext('name');

    console.log('>>>firebase',ctx.hook,'found package:',pkgName,', name:',appName);

    var env = null;
    if(pkgName == 'co.traipse.app') env = 'prod';
    if(pkgName == 'co.traipse.appstaging') env = 'staging';
    if(env == null) {
        console.log('>>>env unknown, exiting');
        return false;
    } else {
        console.log('>>>firebase',ctx.hook,'determined env',env);
    }

    for(let platform of platforms) {
        var file;
        var tgtFiles = [];

        if(platform == 'ios') {
            file = ctx.opts.projectRoot + '/' + config_dir + '/' + ios_base_fname.replace('%ENV%', env);
            //tgtFiles.push(ctx.opts.projectRoot + '/platforms/' + platform + '/' + appName + '/Resources/' + ios_base_fname.replace('-%ENV%', '')); ;
            //tgtFiles.push(ctx.opts.projectRoot + '/platforms/' + platform + '/' + appName + '/Resources/Resources/' + ios_base_fname.replace('-%ENV%', '')); ;
            tgtFiles.push(ctx.opts.projectRoot + '/' + ios_base_fname.replace('-%ENV%',''));
        } else if(platform == 'android') {
            file = ctx.opts.projectRoot + '/' + config_dir + '/' + android_base_fname.replace('%ENV%', env);
            //tgtFiles.push(ctx.opts.projectRoot + '/platforms/' + platform + '/' + android_base_fname.replace('-%ENV%', '')); ;
            tgtFiles.push(ctx.opts.projectRoot + '/' + android_base_fname.replace('-%ENV%',''));
        } else {
            console.log('>>>unknown platform',platform,', skipping');
        }

        for(let tgt of tgtFiles) {
            try{ 
                fs.copySync(file, tgt);
                console.log('>>>copied',file,'->',tgt);
            } catch (err) {
                console.log('>>>problem copying: ',err);
            }
        }
    }
}
