module.exports = function(ctx) {
    // directories relative to project root
    var iconDir = "resources/icons/android_notification/";
    var icons = ["traipse-toolbar-hdpi.png", "traipse-toolbar-mdpi.png", "traipse-toolbar-ldpi.png", "traipse-toolbar-xhdpi.png"];
    var tgtDir = "platforms/android/res/";
    var tgtFile = "ic_notification.png";

    var fs = require('fs-extra');
    var path = require('path');
    var exec = require('child_process').exec;
    var et = ctx.requireCordovaModule('elementtree');

    var configXml = path.join(ctx.opts.projectRoot,'config.xml');
    var xmlData = fs.readFileSync(configXml).toString();
    var eTree = et.parse(xmlData);
    var pkgName = eTree.getroot().attrib.id;
    var appName = eTree.findtext('name');

    console.log('>>>android icons hook found package:',pkgName,', name:',appName);

    var env = null;
    if(pkgName == 'co.traipse.app') env = 'prod';
    if(pkgName == 'co.traipse.appstaging') env = 'staging';
    if(env == null) {
        console.log('>>>env unknown, exiting');
        return false;
    } else {
        console.log('>>>android icons hook determined env',env);
    }

    for(let platform of ctx.opts.platforms) {
        if(platform == 'android') {
            for(let icon of icons) {
                // pull out dpi
                var dpi = icon.split('-')[2].split('.')[0];
                var dir = ctx.opts.projectRoot + '/' + tgtDir + 'drawable-' + dpi;
                fs.ensureDirSync(dir);
                fs.copyFileSync(ctx.opts.projectRoot + '/' + iconDir + icon, dir + '/' + tgtFile);
            }
        } 
    }

    // also copy in this file that fixes a gradle issue - should probably make this a separate hook 
    fs.copyFileSync(ctx.opts.projectRoot + '/build-extras.gradle', ctx.opts.projectRoot + '/platforms/android/build-extras.gradle');
}
