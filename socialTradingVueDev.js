/*
The JulioBotPro Social Trade is one of the 3 clients of the JulioBotPro P2P Network:

    * JulioBotPro Mobile
    * JulioBotPro Social Trade
    * JulioBotPro Server
    
Users can use any of these clients for their social trading activities.

This module represents the Nodejs command that users have to start the Social Trade App..

*/

let APP_ROOT = require('./SocialTradingRoot.js')
let APP_ROOT_MODULE = APP_ROOT.newSocialTradingRoot()
APP_ROOT_MODULE.run({},'vueDev')