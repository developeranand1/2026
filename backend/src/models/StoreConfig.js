const mongoose = require("mongoose");

const deliverySlotSchema = new mongoose.Schema(
    {
        id: { type: String, required: true },
        label: { type: String, required: true },
        time: { type: String, required: true },
        icon: { type: String, default: "clock-outline" },
        isExpress: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true }
    },
    { _id: false }
);

const paymentGatewaySchema = new mongoose.Schema(
    {
        id: { type: String, required: true },
        code: { type: String, required: true }, // upi, razorpay, card, netbanking, cod
        title: { type: String, required: true },
        subtitle: { type: String, default: "" },
        icon: { type: String, default: "lightning-bolt" },
        color: { type: String, default: "#16a34a" },
        isEnabled: { type: Boolean, default: true },
        upiId: { type: String, default: "" },
        merchantName: { type: String, default: "KrisiMarg Fresh" },
        publicKey: { type: String, default: "" },
        secretKey: { type: String, default: "" },
        mode: { type: String, enum: ["test", "live"], default: "test" },
        instructions: { type: String, default: "" },
        extraFee: { type: Number, default: 0 },
        displayOrder: { type: Number, default: 0 }
    },
    { _id: false }
);

const helplineSchema = new mongoose.Schema(
    {
        label: { type: String, required: true },
        display: { type: String, required: true },
        raw: { type: String, required: true },
        whatsappEnabled: { type: Boolean, default: true },
        isActive: { type: Boolean, default: true }
    },
    { _id: false }
);

const storeConfigSchema = new mongoose.Schema(
    {
        key: { type: String, unique: true, default: "default_store_config" },
        hasInitializedSeed: { type: Boolean, default: false },
        storeName: { type: String, default: "KrisiMarg Fresh" },
        deliveryTimeHeading: { type: String, default: "Delivery in 10-15 mins" },
        defaultCity: { type: String, default: "Gorakhpur / Local Area" },
        promoBadge: { type: String, default: "100% FARM FRESH" },
        promoTitle: { type: String, default: "Direct Farm To Doorstep" },
        promoSubtitle: { type: String, default: "Pure Milk, Dahi & Veggies • Single Item Orders Allowed" },
        promoBannerImage: { type: String, default: "" },
        deliveryFee: { type: Number, default: 0 },
        freeDeliveryAbove: { type: Number, default: 199 },
        minOrderAmount: { type: Number, default: 0 },
        deliverySlots: [deliverySlotSchema],
        paymentGateways: [paymentGatewaySchema],
        helplines: [helplineSchema]
    },
    { timestamps: true }
);

module.exports = mongoose.model("StoreConfig", storeConfigSchema);
