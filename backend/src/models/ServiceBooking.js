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
            enum: ["electrician", "ambulance", "bike", "car", "doctor", "tractor"]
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

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false
        }
    },
    { timestamps: true }
);

serviceBookingSchema.pre("save", function (next) {
    if (!this.bookingId) {
        const prefix = this.serviceType ? this.serviceType.substring(0, 3).toUpperCase() : "SRV";
        this.bookingId = `${prefix}${Date.now()}`;
    }
    next();
});

module.exports = mongoose.model("ServiceBooking", serviceBookingSchema);
