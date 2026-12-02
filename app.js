const express = require('express');
const cookieParser = require('cookie-parser');
const userRoutes = require('./routes/userRoutes');
const trainerRoutes=require('./routes/trainerRoutes');
const bookingRoutes=require('./routes/bookingRoute');
const classRoutes=require('./routes/classRoute');
const paymentRoutes=require('./routes/paymentRoute');
const path = require('path');
const app = express();
app.use(express.static(path.join(__dirname,'publichtml')));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.set('view engine', 'ejs');
app.set('views', './views');


app.use('/api/users', userRoutes);
app.use('/api/trainer',trainerRoutes);
app.use('/api/bookings',bookingRoutes);
app.use('/api/classes',classRoutes);
app.use('/api/payments',paymentRoutes);


app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});
 
module.exports = app;
 