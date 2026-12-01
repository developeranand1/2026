const mongoose = require("mongoose");

const storeProductSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        hindiName: { type: String, trim: true, default: "" },
        brand: { type: String, trim: true, default: "KrisiMarg Fresh" },
        sku: { type: String, trim: true, default: "" },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StoreCategory",
            required: false
        },
        categoryName: { type: String, trim: true, default: "Fresh Produce" },

        subcategory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StoreSubcategory",
            required: false
        },
        subcategoryName: { type: String, trim: true, default: "" },

        unit: { type: String, required: true, trim: true, default: "1 kg" },
        mrp: { type: Number, required: true, default: 0 },
        sellingPrice: { type: Number, required: true },
        discountPercent: { type: Number, default: 0 },

        stockQuantity: { type: Number, default: 100 },
        isInStock: { type: Boolean, default: true },
        maxOrderQty: { type: Number, default: 20 },

        deliveryTime: { type: String, default: "15 mins" },
        badgeText: { type: String, default: "FRESH" },

        image: { type: String, required: true },
        images: [{ type: String }],

        description: { type: String, default: "" },
        highlights: { type: String, default: "" },
        shelfLife: { type: String, default: "" },

        isFeatured: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        displayOrder: { type: Number, default: 0 }
    },
    { timestamps: true }
);

storeProductSchema.pre("save", function () {
    if (!this.mrp || this.mrp < this.sellingPrice) {
        this.mrp = this.sellingPrice;
    }
    if (this.mrp > this.sellingPrice) {
        this.discountPercent = Math.round(((this.mrp - this.sellingPrice) / this.mrp) * 100);
    } else {
        this.discountPercent = 0;
    }
    if ((!this.images || this.images.length === 0) && this.image) {
        this.images = [this.image];
    }
});

module.exports = mongoose.model("StoreProduct", storeProductSchema);
