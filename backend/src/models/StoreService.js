const mongoose = require("mongoose");

const storeServiceSchema = new mongoose.Schema(
    {
        serviceType: { type: String, required: true, unique: true, lowercase: true, trim: true },
        title: { type: String, required: true, trim: true },
        hindiTitle: { type: String, trim: true, default: "" },
        tag: { type: String, trim: true, default: "24/7 SERVICE" },
        description: { type: String, default: "" },
        baseCharge: { type: Number, default: 0 },
        chargeLabel: { type: String, default: "Pay on Inspection" },
        iconFamily: { type: String, default: "MaterialCommunityIcons" },
        iconName: { type: String, default: "tools" },
        color: { type: String, default: "#0284c7" },
        image: { type: String, default: "" },
        isEmergencyDefault: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        displayOrder: { type: Number, default: 0 }
    },
    { timestamps: true }
);

module.exports = mongoose.model("StoreService", storeServiceSchema);
