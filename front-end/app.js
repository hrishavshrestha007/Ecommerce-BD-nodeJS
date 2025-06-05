var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');


var indexRouter = require('./routes/index');
var loginRoutes = require('./routes/login');
const logoutRouter = require('./routes/logout');
const productsRouter = require('./routes/products');
const brandsRouter = require('./routes/brands');
const categoriesRouter = require('./routes/categories');
const rolesRouter = require('./routes/roles');
const usersRouter = require('./routes/users');
const ordersRouter = require('./routes/orders');
const searchRouter = require('./routes/search');
const clearRouter = require('./routes/clear');
const addProductsRouter = require('./routes/addProducts');


var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static('public'));
app.use(express.static(path.join(__dirname, 'public')));



app.use('/', indexRouter);
app.use('/login', loginRoutes);
app.use('/logout', logoutRouter);
app.use('/products', productsRouter);
app.use('/brands', brandsRouter);
app.use('/categories', categoriesRouter);
app.use('/roles', rolesRouter);
app.use('/users', usersRouter);
app.use('/orders', ordersRouter);
app.use('/search', searchRouter);
app.use('/clear', clearRouter);
app.use('/addProducts', addProductsRouter);


// catch 404 and forward to error handler
app.use(function (req, res, next) {
  console.error(`404 error encountered for URL: ${req.url}`);
  next(createError(404));
});


// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
