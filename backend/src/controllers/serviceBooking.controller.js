const mongoose = require("mongoose");
const ServiceBooking = require("../models/ServiceBooking");
const StoreCustomer = require("../models/StoreCustomer");
const { getIsConnected, connectDB } = require("../config/db");

let inMemoryBookings = [];

const checkDB = async () => {
    if (!getIsConnected()) {
        try {
            await connectDB();
        } catch (e) {
            console.warn("DB connection attempt failed, using fallback:", e.message);
        }
    }
};

/**
 * Customer creates on-demand service booking (Dynamic types: Electrician, Doctor, Ambulance, Bike, Car, etc.)
 */
exports.createBooking = async (req, res) => {
    try {
        await checkDB();

        const {
            storeCustomer,
            serviceType,
            serviceTitle,
            customerName,
            customerMobile,
            customerEmail,
            city,
            address,
            location,
            preferredTime,
            description,
            isEmergency,
            estimatedFee,
            paymentMethod,
            paymentStatus
        } = req.body;

        if (!serviceType || !customerName || !customerMobile || !address) {
            return res.status(400).json({
                success: false,
                message: "Service type, name, mobile number, and address are required."
            });
        }

        const cleanType = serviceType.toString().toLowerCase().trim();

        const newBooking = {
            bookingId: `${cleanType.substring(0, 3).toUpperCase()}${Date.now()}`,
            storeCustomer: storeCustomer && mongoose.Types.ObjectId.isValid(storeCustomer) ? storeCustomer : undefined,
            serviceType: cleanType,
            serviceTitle: (serviceTitle || cleanType).trim(),
            customerName: customerName.trim(),
            customerMobile: customerMobile.trim(),
            customerEmail: (customerEmail || "").trim(),
            city: (city || "Local Area").trim(),
            address: address.trim(),
            location: location || {},
            preferredTime: preferredTime || "24 Hours Instant Service",
            description: description || "",
            isEmergency: Boolean(isEmergency || cleanType === "ambulance"),
            estimatedFee: Number(estimatedFee) || 0,
            paymentMethod: paymentMethod || "Pay After Service",
            paymentStatus: paymentStatus || "pending",
            status: "pending"
        };

        if (getIsConnected()) {
            let custDoc = null;
            if (newBooking.storeCustomer) {
                custDoc = await StoreCustomer.findById(newBooking.storeCustomer);
            } else {
                custDoc = await StoreCustomer.findOne({ phone: newBooking.customerMobile });
                if (custDoc) newBooking.storeCustomer = custDoc._id;
            }

            const booking = await ServiceBooking.create(newBooking);

            if (custDoc) {
                custDoc.totalBookings = (custDoc.totalBookings || 0) + 1;
                if (location && location.latitude && location.longitude) {
                    custDoc.location = { ...location, updatedAt: new Date() };
                }
                await custDoc.save();
            }

            return res.status(201).json({
                success: true,
                message: `${cleanType.toUpperCase()} service booked successfully! Our coordinator will contact you immediately.`,
                data: booking
            });
        } else {
            const fallbackBooking = { ...newBooking, _id: `mem_${Date.now()}`, createdAt: new Date() };
            inMemoryBookings.unshift(fallbackBooking);
            return res.status(201).json({
                success: true,
                message: `${cleanType.toUpperCase()} service booked successfully! (Stored in local state)`,
                data: fallbackBooking
            });
        }
    } catch (error) {
        console.error("Create Service Booking Error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to book service."
        });
    }
};

/**
 * Get all service bookings (for Admin Portal & Customer Booking History)
 */
exports.getAllBookings = async (req, res) => {
    try {
        await checkDB();

        const { serviceType, status, emergency, search, customerMobile, customerEmail, page = 1, limit = 50 } = req.query;

        if (getIsConnected()) {
            const filter = {};
            if (serviceType && serviceType !== "all") {
                filter.serviceType = serviceType.toLowerCase();
            }
            if (status && status !== "all") {
                filter.status = status;
            }
            if (emergency === "true") {
                filter.isEmergency = true;
            }
            if (customerMobile) {
                const digits = customerMobile.toString().replace(/\D/g, "").slice(-10);
                filter.customerMobile = { $regex: digits || customerMobile, $options: "i" };
            }
            if (customerEmail) {
                filter.customerEmail = customerEmail.toString().trim().toLowerCase();
            }
            if (search) {
                filter.$or = [
                    { bookingId: { $regex: search, $options: "i" } },
                    { customerName: { $regex: search, $options: "i" } },
                    { customerMobile: { $regex: search, $options: "i" } },
                    { city: { $regex: search, $options: "i" } }
                ];
            }

            const total = await ServiceBooking.countDocuments(filter);
            const bookings = await ServiceBooking.find(filter)
                .sort({ isEmergency: -1, createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(Number(limit));

            return res.json({
                success: true,
                total,
                page: Number(page),
                data: bookings
            });
        } else {
            let results = [...inMemoryBookings];
            if (serviceType && serviceType !== "all") {
                results = results.filter(b => b.serviceType === serviceType.toLowerCase());
            }
            if (status && status !== "all") {
                results = results.filter(b => b.status === status);
            }
            if (emergency === "true") {
                results = results.filter(b => b.isEmergency);
            }
            if (customerMobile) {
                const digits = customerMobile.toString().replace(/\D/g, "").slice(-10);
                results = results.filter(b => (b.customerMobile || "").includes(digits));
            }
            if (customerEmail) {
                results = results.filter(b => (b.customerEmail || "").toLowerCase() === customerEmail.toLowerCase());
            }
            if (search) {
                const s = search.toLowerCase();
                results = results.filter(b =>
                    b.customerName?.toLowerCase().includes(s) ||
                    b.customerMobile?.includes(s) ||
                    b.bookingId?.toLowerCase().includes(s)
                );
            }
            return res.json({
                success: true,
                total: results.length,
                page: 1,
                data: results
            });
        }
    } catch (error) {
        console.error("Get All Bookings Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Update Booking Status or Assign Partner (for Admin Portal)
 */
exports.updateBookingStatus = async (req, res) => {
    try {
        await checkDB();

        const { id } = req.params;
        const { status, assignedPartner, estimatedFee, paymentStatus } = req.body;

        if (getIsConnected()) {
            const booking = await ServiceBooking.findById(id);
            if (!booking) {
                return res.status(404).json({
                    success: false,
                    message: "Booking not found"
                });
            }

            if (status) booking.status = status;
            if (assignedPartner) booking.assignedPartner = assignedPartner;
            if (estimatedFee !== undefined) booking.estimatedFee = estimatedFee;
            if (paymentStatus) booking.paymentStatus = paymentStatus;

            await booking.save();

            return res.json({
                success: true,
                message: `Booking status updated to ${booking.status}`,
                data: booking
            });
        } else {
            const idx = inMemoryBookings.findIndex(b => b._id === id || b.bookingId === id);
            if (idx !== -1) {
                if (status) inMemoryBookings[idx].status = status;
                if (assignedPartner) inMemoryBookings[idx].assignedPartner = assignedPartner;
                if (estimatedFee !== undefined) inMemoryBookings[idx].estimatedFee = estimatedFee;
                if (paymentStatus) inMemoryBookings[idx].paymentStatus = paymentStatus;
                return res.json({
                    success: true,
                    message: `Booking status updated to ${inMemoryBookings[idx].status}`,
                    data: inMemoryBookings[idx]
                });
            }
            return res.status(404).json({ success: false, message: "Booking not found" });
        }
    } catch (error) {
        console.error("Update Booking Status Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Delete Service Booking (for Admin Portal)
 */
exports.deleteBooking = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;

        if (getIsConnected()) {
            await ServiceBooking.findByIdAndDelete(id);
            return res.json({ success: true, message: "Booking deleted successfully" });
        } else {
            inMemoryBookings = inMemoryBookings.filter(b => b._id !== id && b.bookingId !== id);
            return res.json({ success: true, message: "Booking deleted successfully" });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
