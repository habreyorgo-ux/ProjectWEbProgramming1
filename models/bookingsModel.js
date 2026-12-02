const db = require('../config/db');

async function getAllBookings() {
    const query = 'SELECT * FROM class_bookings';
    const [rows] = await db.execute(query);
    return rows;
}

async function getBookingById(bookingId) {
    const query = 'SELECT * FROM class_bookings WHERE booking_id = ?';
    const [rows] = await db.execute(query, [bookingId]);
    return rows[0];
}

async function createBooking(memberId, classId, bookingDate) {
    const query = `
        INSERT INTO class_bookings (member_id, class_id, booking_date)
        VALUES (?, ?, ?)
    `;
    const [result] = await db.execute(query, [
        memberId ?? null,
        classId ?? null,
        bookingDate ?? null
    ]);
    return result.insertId;
}

module.exports = {
    getAllBookings,
    getBookingById,
    createBooking
};