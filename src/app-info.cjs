'use strict';
// package.json is the single source of truth for the version and project page.
const {version,homepage}=require('../package.json');
module.exports={version,homepage,userAgent:`Airview/${version} (+${homepage})`};
