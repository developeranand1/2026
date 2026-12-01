const mongoose = require("mongoose");

const storeSubcategorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        hindiName: { type: String, trim: true, default: "" },
        slug: { type: String, trim: true, lowercase: true },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StoreCategory",
            required: true
        },
        description: { type: String, trim: true, default: "" },
        image: { type: String, default: "" },
        iconName: { type: String, default: "tag-outline" },
        displayOrder: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
);

storeSubcategorySchema.pre("save", function () {
    if (!this.slug && this.name) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
    }
});

module.exports = mongoose.model("StoreSubcategory", storeSubcategorySchema);
