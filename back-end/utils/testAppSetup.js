const express = require('express');
const jsend = require('jsend');
const brandRouter = require('../routes/brandRoutes');
const productRouter = require('../routes/productsRoutes');
const categoryRouter = require('../routes/categoryRoutes');


const app = express();

app.use(express.json());
app.use(jsend.middleware);
app.use('/brands', brandRouter);
app.use('/products', productRouter);
app.use('/categories', categoryRouter);


module.exports = app;