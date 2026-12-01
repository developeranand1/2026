const mongoose = require("mongoose");
const Order = require("../models/Order");
const StoreCustomer = require("../models/StoreCustomer");
const { getIsConnected, connectDB } = require("../config/db");

// Fallback in-memory store if MongoDB Atlas network is unreachable
let inMemoryOrders = [];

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
 * Create a new Customer Product Order (Store Products, Milk, Dahi, Vegetables, Ghee, etc.)
 */
exports.createOrder = async (req, res) => {
    try {
        await checkDB();

        const {
            storeCustomer,
            customerName,
            customerMobile,
            customerEmail,
            deliveryAddress,
            city,
            location,
            deliverySlot,
            items,
            subtotalAmount,
            deliveryFee,
            gatewayFee,
            totalAmount,
            paymentMethod,
            paymentGatewayCode,
            paymentStatus,
            paymentDetails,
            notes
        } = req.body;

        if (!customerName || !customerMobile || !deliveryAddress) {
            return res.status(400).json({
                success: false,
                message: "Customer name, mobile number, and delivery address are required."
            });
        }

        const code = (paymentGatewayCode || paymentMethod || "cod").toLowerCase();
        const isOnlinePaid =
            paymentStatus === "paid" ||
            Boolean(paymentDetails && (paymentDetails.razorpayPaymentId || paymentDetails.transactionId || paymentDetails.upiRef));

        const computedPaymentStatus = paymentStatus
            ? paymentStatus
            : isOnlinePaid
                ? "paid"
                : code === "cod"
                    ? "pending"
                    : "verification_pending";

        const newOrderData = {
            orderId: `ORD${Date.now()}`,
            storeCustomer: storeCustomer && mongoose.Types.ObjectId.isValid(storeCustomer) ? storeCustomer : undefined,
            customerName: customerName.trim(),
            customerMobile: customerMobile.trim(),
            customerEmail: (customerEmail || "").trim(),
            deliveryAddress: deliveryAddress.trim(),
            city: (city || "Local Area").trim(),
            location: location || {},
            deliverySlot: deliverySlot || "6:00 AM - 9:00 AM",
            items: Array.isArray(items) && items.length > 0
                ? items
                : [{ name: "Store Fresh Products", quantity: 1, price: Number(totalAmount) || 0 }],
            subtotalAmount: Number(subtotalAmount || totalAmount) || 0,
            deliveryFee: Number(deliveryFee) || 0,
            gatewayFee: Number(gatewayFee) || 0,
            totalAmount: Number(totalAmount) || 0,
            paymentMethod: paymentMethod || "COD",
            paymentGatewayCode: code,
            paymentStatus: computedPaymentStatus,
            paymentDetails: paymentDetails || {},
            status: "pending",
            notes: notes || ""
        };

        if (getIsConnected()) {
            // Auto-link StoreCustomer by ID or mobile
            let custDoc = null;
            if (newOrderData.storeCustomer) {
                custDoc = await StoreCustomer.findById(newOrderData.storeCustomer);
            } else {
                custDoc = await StoreCustomer.findOne({ phone: newOrderData.customerMobile });
                if (custDoc) newOrderData.storeCustomer = custDoc._id;
            }

            const order = await Order.create(newOrderData);

            if (custDoc) {
                custDoc.totalOrders = (custDoc.totalOrders || 0) + 1;
                if (newOrderData.deliveryAddress) custDoc.address = newOrderData.deliveryAddress;
                if (newOrderData.city) custDoc.city = newOrderData.city;
                if (location && location.latitude && location.longitude) {
                    custDoc.location = { ...location, updatedAt: new Date() };
                }
                await custDoc.save();
            }

            return res.status(201).json({
                success: true,
                message: "Order placed successfully!",
                data: order
            });
        } else {
            const fallbackOrder = { ...newOrderData, _id: `mem_${Date.now()}`, createdAt: new Date() };
            inMemoryOrders.unshift(fallbackOrder);
            return res.status(201).json({
                success: true,
                message: "Order received successfully (Stored in local state)!",
                data: fallbackOrder
            });
        }
    } catch (error) {
        console.error("Create Order Error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to place order."
        });
    }
};

/**
 * Get all orders (for Admin Portal & Customer Order History filtered by mobile)
 */
exports.getAllOrders = async (req, res) => {
    try {
        await checkDB();

        const { status, search, customerMobile, customerEmail, page = 1, limit = 50 } = req.query;

        if (getIsConnected()) {
            const filter = {};
            if (status && status !== "all") {
                filter.status = status;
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
                    { orderId: { $regex: search, $options: "i" } },
                    { customerName: { $regex: search, $options: "i" } },
                    { customerMobile: { $regex: search, $options: "i" } },
                    { city: { $regex: search, $options: "i" } }
                ];
            }

            const total = await Order.countDocuments(filter);
            const orders = await Order.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(Number(limit));

            return res.json({
                success: true,
                total,
                page: Number(page),
                data: orders
            });
        } else {
            let results = [...inMemoryOrders];
            if (status && status !== "all") {
                results = results.filter(o => o.status === status);
            }
            if (customerMobile) {
                const digits = customerMobile.toString().replace(/\D/g, "").slice(-10);
                results = results.filter(o => (o.customerMobile || "").includes(digits));
            }
            if (customerEmail) {
                results = results.filter(o => (o.customerEmail || "").toLowerCase() === customerEmail.toLowerCase());
            }
            if (search) {
                const s = search.toLowerCase();
                results = results.filter(o =>
                    o.customerName?.toLowerCase().includes(s) ||
                    o.customerMobile?.includes(s) ||
                    o.orderId?.toLowerCase().includes(s)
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
        console.error("Get All Orders Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Update Order Status (for Admin Portal)
 */
exports.updateOrderStatus = async (req, res) => {
    try {
        await checkDB();

        const { id } = req.params;
        const { status, paymentStatus, notes } = req.body;

        if (getIsConnected()) {
            const order = await Order.findById(id);
            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found"
                });
            }

            if (status) order.status = status;
            if (paymentStatus) order.paymentStatus = paymentStatus;
            if (notes !== undefined) order.notes = notes;

            await order.save();

            return res.json({
                success: true,
                message: `Order status updated to ${order.status}`,
                data: order
            });
        } else {
            const idx = inMemoryOrders.findIndex(o => o._id === id || o.orderId === id);
            if (idx !== -1) {
                if (status) inMemoryOrders[idx].status = status;
                if (paymentStatus) inMemoryOrders[idx].paymentStatus = paymentStatus;
                if (notes !== undefined) inMemoryOrders[idx].notes = notes;
                return res.json({
                    success: true,
                    message: `Order status updated to ${inMemoryOrders[idx].status}`,
                    data: inMemoryOrders[idx]
                });
            }
            return res.status(404).json({ success: false, message: "Order not found" });
        }
    } catch (error) {
        console.error("Update Order Status Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Delete Order (for Admin Portal)
 */
exports.deleteOrder = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;

        if (getIsConnected()) {
            await Order.findByIdAndDelete(id);
            return res.json({
                success: true,
                message: "Order deleted successfully"
            });
        } else {
            inMemoryOrders = inMemoryOrders.filter(o => o._id !== id && o.orderId !== id);
            return res.json({
                success: true,
                message: "Order deleted successfully"
            });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
