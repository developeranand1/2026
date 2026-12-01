const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
    productId: { type: String, default: "" },
    name: { type: String, required: true },
    category: { type: String, default: "Dairy & Grocery" },
    quantity: { type: Number, required: true, default: 1 },
    unit: { type: String, default: "unit" },
    price: { type: Number, required: true },
    image: { type: String, default: "" }
}, { _id: false });

const orderSchema = new mongoose.Schema(
    {
        orderId: {
            type: String,
            unique: true
        },

        // Customer details
        storeCustomer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StoreCustomer",
            required: false
        },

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

        location: {
            latitude: { type: Number, default: null },
            longitude: { type: Number, default: null },
            formattedAddress: { type: String, default: "" }
        },

        // Dynamic delivery slot configured in Admin
        deliverySlot: {
            type: String,
            default: "6:00 AM - 9:00 AM"
        },

        // Ordered items (Store products, Milk, Dahi, Vegetables, Ghee, etc.)
        items: [orderItemSchema],

        subtotalAmount: {
            type: Number,
            default: 0
        },

        deliveryFee: {
            type: Number,
            default: 0
        },

        gatewayFee: {
            type: Number,
            default: 0
        },

        totalAmount: {
            type: Number,
            required: true,
            default: 0
        },

        paymentMethod: {
            type: String,
            default: "COD"
        },

        paymentGatewayCode: {
            type: String,
            default: "cod"
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed", "verification_pending"],
            default: "pending"
        },

        paymentDetails: {
            transactionId: { type: String, default: "" },
            razorpayOrderId: { type: String, default: "" },
            razorpayPaymentId: { type: String, default: "" },
            upiRef: { type: String, default: "" }
        },

        status: {
            type: String,
            enum: [
                "pending",
                "confirmed",
                "packed",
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

orderSchema.pre("save", function () {
    if (!this.orderId) {
        this.orderId = `ORD${Date.now()}`;
    }
});

module.exports = mongoose.model("Order", orderSchema);
