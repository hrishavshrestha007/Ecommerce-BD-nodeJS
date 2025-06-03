var express = require('express');
var router = express.Router();

router.get('/', function(req, res, next) {
  res.render('roles');
});

module.exports = router;