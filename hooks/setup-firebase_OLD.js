// DO NOT ENABLE - original version that was conflicting with the cordova-plugin-firebase after_prepare
module.exports = function(ctx) {
    // some config vars
    var config_dir = 'firebase-configs';
    var ios_base_fname = 'GoogleService-Info-%ENV%.plist';
    var android_base_fname = 'google-services-%ENV%.json';

    var fs = require('fs-extra');
    //var fs = require('fs');
    var path = require('path');
    var et = ctx.requireCordovaModule('elementtree');

    var configXml = path.join(ctx.opts.projectRoot,'config.xml');
    var xmlData = fs.readFileSync(configXml).toString();
    var eTree = et.parse(xmlData);
    var pkgName = eTree.getroot().attrib.id;
    var appName = eTree.findtext('name');

    console.log('>>>firebase hook found package:',pkgName,', name:',appName);

    var env = null;
    if(pkgName == 'co.traipse.app') env = 'prod';
    if(pkgName == 'co.traipse.appstaging') env = 'staging';
    if(env == null) {
        console.log('>>>env unknown, exiting');
        return false;
    } else {
        console.log('>>>firebase hook determined env',env);
    }

    for(let platform of ctx.opts.platforms) {
        var file;
        var tgtFiles = [];

        if(platform == 'ios') {
            file = ctx.opts.projectRoot + '/' + config_dir + '/' + ios_base_fname.replace('%ENV%', env);
            tgtFiles.push(ctx.opts.projectRoot + '/platforms/' + platform + '/' + appName + '/Resources/' + ios_base_fname.replace('-%ENV%', '')); ;
            tgtFiles.push(ctx.opts.projectRoot + '/platforms/' + platform + '/' + appName + '/Resources/Resources/' + ios_base_fname.replace('-%ENV%', '')); ;
        } else if(platform == 'android') {
            file = ctx.opts.projectRoot + '/' + config_dir + '/' + android_base_fname.replace('%ENV%', env);
            tgtFiles.push(ctx.opts.projectRoot + '/platforms/' + platform + '/' + android_base_fname.replace('-%ENV%', '')); ;
        } else {
            console.log('>>>unknown platform',platform,', skipping');
        }

        for(let tgt of tgtFiles) {
            try{ 
                fs.copySync(file, tgt);
            } catch (err) {
                console.log('>>>problem copying: ',err);
            }
        }
    }
}
