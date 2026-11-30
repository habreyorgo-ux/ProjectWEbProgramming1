const bookingModel = require('../models/bookingsModel');

class BookingController {
    static async getAllBookings(req, res) {
        try {
            const bookings = await bookingModel.getAllBookings();
            res.json(bookings);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    static async getBookingById(req, res) {
        try {
            const bookingId = req.params.id;
            const bookingData = await bookingModel.getBookingById(bookingId);
            if (!bookingData) {
                return res.status(404).json({ message: 'Booking not found' });
            }
            res.json(bookingData);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    static async createBooking(req, res) {
        try {
            const { member_id, class_id, booking_date } = req.body;
            if (!member_id || !class_id || !booking_date) {
                return res.status(400).json({ message: 'All fields are required' });
            }
            const newBookingId = await bookingModel.createBooking(member_id, class_id, booking_date);
            res.status(201).json({ message: 'Booking created successfully', bookingId: newBookingId });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}

module.exports = BookingController;
