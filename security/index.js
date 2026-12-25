'use strict';
module.exports = {
  identity: require('./identity-protection'),
  sessions: require('./session-guard'),
  data: require('./data-fortress'),
  server: require('./server-fortress'),
  api: require('./api-sentinel')
};
