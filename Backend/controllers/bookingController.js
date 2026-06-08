const Booking = require('../models/Booking');
const Event = require('../models/Event');
const OTP = require('../models/OTP');
const { sendBookingEmail, sendOTPEmail, sendCancellationEmail } = require('../utils/email');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.sendBookingOTP = async (req, res) => {
    try {
        const otp = generateOTP();
        await OTP.findOneAndDelete({ email: req.user.email, action: 'event_booking' });
        await OTP.create({ email: req.user.email, otp, action: 'event_booking', expiresAt: new Date(Date.now() + 5 * 60 * 1000) });
        await sendOTPEmail(req.user.email, otp, 'event_booking');
        res.json({ success: true, message: 'OTP sent successfully' });
    } catch (error) {
        console.error('Send OTP error:', error);
        res.status(500).json({ success: false, message: 'Error sending OTP', error: error.message });
    }
};

exports.createBooking = async (req, res) => {
    try {
        const { eventId, seats } = req.body;
        console.log('📦 Create booking:', { eventId, seats, userId: req.user._id });

        if (!eventId || !seats) {
            return res.status(400).json({ success: false, message: 'Please provide eventId and seats' });
        }

        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

        const seatsNum = parseInt(seats);
        if (isNaN(seatsNum) || seatsNum < 1) {
            return res.status(400).json({ success: false, message: 'Invalid number of seats' });
        }

        if (event.availableSeats < seatsNum) {
            return res.status(400).json({ success: false, message: `Only ${event.availableSeats} seats available` });
        }

        const existingBooking = await Booking.findOne({ userId: req.user._id, eventId, status: { $ne: 'cancelled' } });
        if (existingBooking) {
            return res.status(400).json({ success: false, message: 'You already have a booking for this event' });
        }

        const booking = await Booking.create({
            userId: req.user._id, eventId, amount: event.ticketPrice * seatsNum,
            seats: seatsNum, status: 'confirmed', paymentStatus: 'paid'
        });

        event.availableSeats -= seatsNum;
        await event.save();

        await booking.populate('userId', 'name email');
        await booking.populate('eventId', 'title date location ticketPrice imageUrl time');

        try {
            const eventDetails = {
                date: event.date ? new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : null,
                time: event.time || null,
                location: event.location || null,
                seats: seatsNum,
            };
            await sendBookingEmail(req.user.email, req.user.name, event.title, eventDetails);
        } catch (emailErr) {
            console.log('Email failed:', emailErr.message);
        }

        console.log(' Booking created:', booking._id);
        res.status(201).json({ success: true, message: 'Booking confirmed successfully', booking });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

exports.bookEvent = async (req, res) => {
    try {
        const { eventId, otp } = req.body;
        const validOTP = await OTP.findOne({ email: req.user.email, otp, action: 'event_booking' });
        
        if (!validOTP) return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
        if (validOTP.expiresAt < new Date()) {
            await OTP.deleteOne({ _id: validOTP._id });
            return res.status(400).json({ success: false, message: 'OTP has expired' });
        }

        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        if (event.availableSeats <= 0) return res.status(400).json({ success: false, message: 'No seats available' });

        const existingBooking = await Booking.findOne({ userId: req.user._id, eventId, status: { $ne: 'cancelled' } });
        if (existingBooking) return res.status(400).json({ success: false, message: 'Already booked or pending' });

        const booking = await Booking.create({
            userId: req.user._id, eventId, amount: event.ticketPrice,
            seats: 1, status: 'pending', paymentStatus: 'not_paid'
        });

        await OTP.deleteOne({ _id: validOTP._id });
        console.log(' Booking created (pending):', booking._id);
        res.status(201).json({ success: true, message: 'Booking request submitted', booking });
    } catch (error) {
        console.error('Book event error:', error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

exports.confirmBooking = async (req, res) => {
    try {
        const { paymentStatus } = req.body;
        const booking = await Booking.findById(req.params.id).populate('userId', 'name email').populate('eventId', 'title date location ticketPrice time');
        
        if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
        if (booking.status === 'confirmed') return res.status(400).json({ success: false, message: 'Booking is already confirmed' });

        const event = await Event.findById(booking.eventId);
        if (!event || event.availableSeats <= 0) return res.status(400).json({ success: false, message: 'No seats available' });

        booking.status = 'confirmed';
        if (paymentStatus) booking.paymentStatus = paymentStatus;
        await booking.save();

        event.availableSeats -= (booking.seats || 1);
        await event.save();

        try {
            const eventDetails = {
                date: event.date ? new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : null,
                time: event.time || null,
                location: event.location || null,
                seats: booking.seats || 1,
            };
            await sendBookingEmail(booking.userId.email, booking.userId.name, booking.eventId.title, eventDetails);
        } catch (emailErr) {
            console.log('Email failed:', emailErr.message);
        }

        console.log(' Booking confirmed:', booking._id);
        res.json({ success: true, message: 'Booking confirmed successfully', booking });
    } catch (error) {
        console.error('Confirm booking error:', error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

exports.getMyBookings = async (req, res) => {
    try {
        let bookings;
        if (req.user.role === 'admin') {
            bookings = await Booking.find().populate('eventId', 'title date location ticketPrice imageUrl time').populate('userId', 'name email').sort({ createdAt: -1 });
        } else {
            bookings = await Booking.find({ userId: req.user._id }).populate('eventId', 'title date location ticketPrice imageUrl time').sort({ createdAt: -1 });
        }
        console.log(` Found ${bookings.length} bookings`);
        res.json({ success: true, count: bookings.length, bookings });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

exports.cancelBooking = async (req, res) => {
    try {
        console.log(' Cancel booking:', req.params.id, 'User:', req.user.email);
        
        const booking = await Booking.findById(req.params.id)
            .populate('userId', 'name email')
            .populate('eventId', 'title date location ticketPrice availableSeats totalSeats');
        
        if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

        console.log(' Booking:', { id: booking._id, status: booking.status, seats: booking.seats, eventAvailable: booking.eventId?.availableSeats });

        const bookingUserId = booking.userId?._id?.toString() || booking.userId?.toString();
        const requestUserId = req.user._id?.toString();
        
        if (bookingUserId !== requestUserId && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        
        if (booking.status === 'cancelled') return res.status(400).json({ success: false, message: 'Already cancelled' });

        const wasConfirmed = booking.status === 'confirmed';
        const seatsBooked = booking.seats || 1;
        const userEmail = booking.userId?.email;
        const userName = booking.userId?.name;
        const eventTitle = booking.eventId?.title;
        const eventId = booking.eventId?._id || booking.eventId;

        booking.status = 'cancelled';
        await booking.save();
        console.log(' Status updated to cancelled');

        if (wasConfirmed && eventId) {
            const event = await Event.findById(eventId);
            if (event) {
                const oldAvailable = event.availableSeats;
                event.availableSeats += seatsBooked;
                if (event.availableSeats > event.totalSeats) event.availableSeats = event.totalSeats;
                await event.save();
                console.log(` Restored ${seatsBooked} seat(s): ${oldAvailable} → ${event.availableSeats}/${event.totalSeats}`);
            }
        }

        if (userEmail && eventTitle) {
            console.log(' Sending cancellation email to:', userEmail);
            const emailSent = await sendCancellationEmail(userEmail, userName, eventTitle);
            if (emailSent) console.log(' Cancellation email sent!');
            else console.log(' Cancellation email failed');
        }

        console.log(' Booking cancelled:', booking._id);
        res.json({ success: true, message: 'Booking cancelled successfully', booking });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};