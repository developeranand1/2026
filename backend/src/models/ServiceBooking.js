const mongoose = require("mongoose");

const serviceBookingSchema = new mongoose.Schema(
    {
        bookingId: {
            type: String,
            unique: true
        },

        serviceType: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        serviceTitle: {
            type: String,
            default: ""
        },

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

        city: {
            type: String,
            required: true,
            default: "Local Area"
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        location: {
            latitude: { type: Number, default: null },
            longitude: { type: Number, default: null },
            formattedAddress: { type: String, default: "" }
        },

        preferredTime: {
            type: String,
            default: "24 Hours Instant Service"
        },

        description: {
            type: String,
            default: ""
        },

        isEmergency: {
            type: Boolean,
            default: false
        },

        status: {
            type: String,
            enum: ["pending", "confirmed", "assigned", "completed", "cancelled"],
            default: "pending"
        },

        assignedPartner: {
            name: { type: String, default: "" },
            phone: { type: String, default: "" },
            vehicleNumber: { type: String, default: "" }
        },

        estimatedFee: {
            type: Number,
            default: 0
        },

        paymentMethod: {
            type: String,
            default: "Pay After Service"
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed"],
            default: "pending"
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false
        }
    },
    { timestamps: true }
);

serviceBookingSchema.pre("save", function () {
    if (!this.bookingId) {
        const prefix = this.serviceType ? this.serviceType.substring(0, 3).toUpperCase() : "SRV";
        this.bookingId = `${prefix}${Date.now()}`;
    }
});

module.exports = mongoose.model("ServiceBooking", serviceBookingSchema);
