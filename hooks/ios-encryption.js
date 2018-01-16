module.exports = function(ctx) {
    var encryptionInfo = "<key>ITSAppUsesNonExemptEncryption</key><false/>";
    var encryptionCheckString = "ITSAppUsesNonExemptEncryption";
    var tgtReplacement = "<string>English</string>";

    var fs = require('fs-extra');
    var path = require('path');
    var exec = require('child_process').exec;
    var et = ctx.requireCordovaModule('elementtree');

    var configXml = path.join(ctx.opts.projectRoot,'config.xml');
    var xmlData = fs.readFileSync(configXml).toString();
    var eTree = et.parse(xmlData);
    var pkgName = eTree.getroot().attrib.id;
    var appName = eTree.findtext('name');

    console.log('>>>encryption hook found package:',pkgName,', name:',appName);

    var env = null;
    if(pkgName == 'co.traipse.app') env = 'prod';
    if(pkgName == 'co.traipse.appstaging') env = 'staging';
    if(env == null) {
        console.log('>>>env unknown, exiting');
        return false;
    } else {
        console.log('>>>encryption hook determined env',env);
    }

    for(let platform of ctx.opts.platforms) {
        if(platform == 'ios') {
            var plistFile = ctx.opts.projectRoot + '/platforms/' + platform + '/' + appName + '/' + appName + '-Info.plist';
            var cmd = 'sed -e\'s#'+tgtReplacement+'#'+tgtReplacement+encryptionInfo+'#\' < "'+plistFile+'" > "'+plistFile+'.new"';
            // check if the key is already present before processing
            exec('grep -q '+encryptionCheckString+' "'+plistFile+'"', function(err, stdout, stderr) {
                if(err) { //string wasn't found, continue
                    if(err.code == 2) {
                        console.log('>>>some grep problem! '+err.code);
                    } else {
                        console.log('>>>grep exit code: '+err.code+', processing');
                        //console.log(cmd);
                        exec(cmd, function(err, stdout, stderr) {
                            if(err) {
                                console.log('>>>some sed problem!');
                            } else {
                                fs.copyFileSync(plistFile+'.new', plistFile);
                                fs.removeSync(plistFile+'.new');
                            }
                        });
                    }
                } else {
                    console.log('>>>'+encryptionCheckString+' match, skipping');
                }
            });
        } 
    }
}
