const Event = require('../models/Event');

exports.getAllEvents = async (req, res) => {
    try {
        const filters = {};
        if (req.query.category) filters.category = req.query.category;
        if (req.query.date) filters.date = { $gte: new Date(req.query.date) };
        if (req.query.location) filters.location = { $regex: req.query.location, $options: 'i' };

        const events = await Event.find(filters).sort({ createdAt: -1 }).populate('createdBy', 'name email');
        res.json({ success: true, count: events.length, events });
    } catch (error) {
        console.error("GET EVENTS ERROR:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        res.json({ success: true, event });
    } catch (error) {
        console.error("GET EVENT BY ID ERROR:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createEvent = async (req, res) => {
    try {
        const { title, date, location, ticketPrice } = req.body;
        if (!title || !date || !location || !ticketPrice) {
            return res.status(400).json({ success: false, message: "Please provide title, date, location, and ticketPrice" });
        }

        const event = new Event({
            title: req.body.title,
            date: req.body.date,
            location: req.body.location,
            ticketPrice: req.body.ticketPrice,
            description: req.body.description || '',
            time: req.body.time || '00:00',
            category: req.body.category || 'General',
            totalSeats: req.body.totalSeats || 100,
            availableSeats: req.body.totalSeats || 100,
            imageUrl: req.body.imageUrl || '',
            createdBy: req.user ? req.user._id : null
        });

        const savedEvent = await event.save();
        res.status(201).json({ success: true, event: savedEvent });
    } catch (error) {
        console.error("CREATE EVENT ERROR:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

        const updates = ['title', 'description', 'date', 'time', 'location', 'ticketPrice', 'category', 'totalSeats', 'imageUrl'];
        updates.forEach(field => {
            if (req.body[field] !== undefined) event[field] = req.body[field];
        });

        if (req.body.totalSeats && req.body.totalSeats !== event.totalSeats) {
            const diff = req.body.totalSeats - event.totalSeats;
            event.availableSeats += diff;
        }

        const updatedEvent = await event.save();
        res.json({ success: true, event: updatedEvent });
    } catch (error) {
        console.error("UPDATE EVENT ERROR:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        await event.deleteOne();
        res.json({ success: true, message: 'Event removed successfully' });
    } catch (error) {
        console.error("DELETE EVENT ERROR:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};