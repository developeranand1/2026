const mongoose = require("mongoose");

const storeCategorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        hindiName: { type: String, trim: true, default: "" },
        slug: { type: String, trim: true, lowercase: true },
        description: { type: String, trim: true, default: "" },
        image: { type: String, default: "" },
        iconFamily: { type: String, default: "MaterialCommunityIcons" },
        iconName: { type: String, default: "storefront-outline" },
        displayOrder: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
);

storeCategorySchema.pre("save", function () {
    if (!this.slug && this.name) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
    }
});

module.exports = mongoose.model("StoreCategory", storeCategorySchema);
