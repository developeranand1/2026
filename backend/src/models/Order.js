const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, default: "Dairy & Grocery" },
    quantity: { type: Number, required: true, default: 1 },
    unit: { type: String, default: "unit" },
    price: { type: Number, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema(
    {
        orderId: {
            type: String,
            unique: true
        },

        // Customer details
        customerName: {
            type: String,
            required: true,
            trim: true
        },

        customerMobile: {
            type: String,
            required: true,
            trim: true
        },

        customerEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: ""
        },

        deliveryAddress: {
            type: String,
            required: true,
            trim: true
        },

        city: {
            type: String,
            default: "Local Area"
        },

        // Preferred delivery slot (as per note: 6-9 AM, 4-11 PM, 24 Hours)
        deliverySlot: {
            type: String,
            enum: [
                "6:00 AM - 9:00 AM",
                "4:00 PM - 11:00 PM",
                "24 Hours Instant Service"
            ],
            default: "6:00 AM - 9:00 AM"
        },

        // Ordered items (Milk, Dahi, Vegetables, Ghee, etc.)
        items: [orderItemSchema],

        totalAmount: {
            type: Number,
            required: true,
            default: 0
        },

        paymentMethod: {
            type: String,
            enum: ["COD", "Online UPI", "Razorpay", "Mandi Escrow"],
            default: "COD"
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed"],
            default: "pending"
        },

        status: {
            type: String,
            enum: [
                "pending",
                "confirmed",
                "out_for_delivery",
                "delivered",
                "cancelled"
            ],
            default: "pending"
        },

        // Backward compatibility for legacy farmer-buyer trade orders
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false
        },

        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false
        },

        crop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Crop",
            required: false
        },

        notes: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

orderSchema.pre("save", function (next) {
    if (!this.orderId) {
        this.orderId = `ORD${Date.now()}`;
    }
    next();
});

module.exports = mongoose.model("Order", orderSchema);
