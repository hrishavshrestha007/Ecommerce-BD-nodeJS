var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const db = require('./models');
const jsend = require('jsend');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger-output.json');
const cors = require('cors');

var indexRouter = require('./routes/index');
var usersRoutes = require('./routes/usersRoutes');
const initRoutes = require('./routes/initRoutes');
const productRoutes = require('./routes/productsRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const membershipRoutes = require('./routes/membershipRoutes');
const userAuthRoutes = require('./routes/userAuthRoutes');
const brandRoutes = require('./routes/brandRoutes');
const searchRoutes = require('./routes/searchRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const roleRoutes = require('./routes/roleRoutes');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

/// Enable CORS for all origins or specific origin
app.use(cors({
  origin: 'http://localhost:3001', // Replace with your frontend's origin
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));


// Initialize database connection
app.use('/', indexRouter);
app.use('/users', usersRoutes);
app.use('/api', initRoutes);
app.use('/products', productRoutes);
app.use('/categories', categoryRoutes);
app.use('/membership', membershipRoutes);
app.use('/auth', userAuthRoutes);
app.use('/brands', brandRoutes);
app.use('/search', searchRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/roles', roleRoutes);

// Swagger setup
app.use('/doc', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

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
