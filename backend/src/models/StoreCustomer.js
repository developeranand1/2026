const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const savedAddressSchema = new mongoose.Schema(
    {
        label: { type: String, default: "Home", trim: true }, // Home, Work, Farm, Other
        fullAddress: { type: String, required: true, trim: true },
        city: { type: String, trim: true, default: "" },
        pincode: { type: String, trim: true, default: "" },
        landmark: { type: String, trim: true, default: "" },
        latitude: { type: Number, default: null },
        longitude: { type: Number, default: null },
        isDefault: { type: Boolean, default: false }
    },
    { _id: true }
);

const storeCustomerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true
        },
        phone: {
            type: String,
            required: [true, "10-digit mobile number is required"],
            unique: true,
            trim: true
        },
        email: {
            type: String,
            required: [true, "Email address is required"],
            unique: true,
            trim: true,
            lowercase: true
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 4,
            select: false
        },
        address: {
            type: String,
            trim: true,
            default: ""
        },
        city: {
            type: String,
            trim: true,
            default: ""
        },
        pincode: {
            type: String,
            trim: true,
            default: ""
        },
        location: {
            latitude: { type: Number, default: null },
            longitude: { type: Number, default: null },
            formattedAddress: { type: String, default: "" },
            updatedAt: { type: Date, default: null }
        },
        addresses: [savedAddressSchema],
        totalOrders: {
            type: Number,
            default: 0
        },
        totalBookings: {
            type: Number,
            default: 0
        },
        isActive: {
            type: Boolean,
            default: true
        },
        lastLoginAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

storeCustomerSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

storeCustomerSchema.methods.matchPassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("StoreCustomer", storeCustomerSchema);
