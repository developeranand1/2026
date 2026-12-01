const crypto = require("crypto");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const Razorpay = require("razorpay");
const cloudinary = require("../config/cloudinary");
const { getIsConnected, connectDB } = require("../config/db");

const StoreCategory = require("../models/StoreCategory");
const StoreSubcategory = require("../models/StoreSubcategory");
const StoreProduct = require("../models/StoreProduct");
const StoreService = require("../models/StoreService");
const StoreConfig = require("../models/StoreConfig");
const StoreCustomer = require("../models/StoreCustomer");
const Order = require("../models/Order");

const checkDB = async () => {
    if (!getIsConnected()) {
        try {
            await connectDB();
        } catch (e) {
            console.warn("Store checkDB fallback:", e.message);
        }
    }
};

// Default Seed Templates (Strictly Zero Emojis, Pure Vector Icons + Real Images)
const DEFAULT_CONFIG = {
    key: "default_store_config",
    storeName: "KrisiMarg Fresh",
    deliveryTimeHeading: "Delivery in 10-15 mins",
    defaultCity: "Gorakhpur / Local Area",
    promoBadge: "100% FARM FRESH",
    promoTitle: "Direct Farm To Doorstep",
    promoSubtitle: "Pure Milk, Dahi & Veggies • Single Item Orders Allowed",
    promoBannerImage: "",
    deliveryFee: 0,
    freeDeliveryAbove: 199,
    minOrderAmount: 0,
    deliverySlots: [
        { id: "morning", label: "Morning Slot: 6:00 AM - 9:00 AM", time: "6:00 AM - 9:00 AM", icon: "weather-sunny", isExpress: false, isActive: true },
        { id: "evening", label: "Evening Slot: 4:00 PM - 11:00 PM", time: "4:00 PM - 11:00 PM", icon: "weather-sunset", isExpress: false, isActive: true },
        { id: "instant", label: "24 Hours Instant Express Delivery", time: "24 Hours Instant Service", icon: "lightning-bolt", isExpress: true, isActive: true }
    ],
    paymentGateways: [
        {
            id: "gw_razorpay",
            code: "razorpay",
            title: "Razorpay Online (UPI / Cards / NetBanking)",
            subtitle: "Pay via PhonePe, GPay, Paytm, Debit/Credit Card or NetBanking",
            icon: "credit-card-outline",
            color: "#0284c7",
            isEnabled: true,
            upiId: "",
            merchantName: "KrisiMarg Fresh",
            publicKey: process.env.RAZORPAY_KEY_ID || "rzp_test_TilkpmSAP3Z4bk",
            secretKey: process.env.RAZORPAY_KEY_SECRET || "KKjSc6A5UnuAJk0b9BtEeOzh",
            mode: "test",
            instructions: "Secured Instant Payment via Razorpay Gateway",
            extraFee: 0,
            displayOrder: 1
        },
        {
            id: "gw_cod",
            code: "cod",
            title: "Cash on Delivery (COD)",
            subtitle: "Pay cash or QR at doorstep after delivery",
            icon: "cash",
            color: "#d97706",
            isEnabled: true,
            upiId: "",
            merchantName: "KrisiMarg Fresh",
            publicKey: "",
            secretKey: "",
            mode: "live",
            instructions: "Pay to delivery partner upon order arrival",
            extraFee: 0,
            displayOrder: 2
        }
    ],
    helplines: [
        { label: "Helpline 1 (Primary Orders & Dispatch)", display: "+91 884 014 0844", raw: "918840140844", whatsappEnabled: true, isActive: true },
        { label: "Helpline 2 (Emergency & Services)", display: "+91 721 915 9731", raw: "917219159731", whatsappEnabled: true, isActive: true },
        { label: "Helpline 3 (Support Desk)", display: "+91 812 613 7013", raw: "918126137013", whatsappEnabled: true, isActive: true }
    ]
};

const DEFAULT_CATEGORIES = [
    {
        name: "Milk & Dairy",
        hindiName: "दूध और डेयरी",
        slug: "dairy",
        description: "Farm fresh A2 milk, curd, ghee and paneer",
        image: "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80",
        iconFamily: "MaterialCommunityIcons",
        iconName: "cup-water",
        displayOrder: 1,
        subs: ["Fresh Cow & Buffalo Milk", "Curd & Chaach", "Paneer & Khoya"]
    },
    {
        name: "Fresh Vegetables",
        hindiName: "ताज़ी सब्ज़ियाँ",
        slug: "vegetables",
        description: "Direct farm harvest leafy greens and seasonal veggies",
        image: "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&w=600&q=80",
        iconFamily: "MaterialCommunityIcons",
        iconName: "leaf",
        displayOrder: 2,
        subs: ["Daily Veggies", "Leafy Greens", "Roots & Onion-Potato"]
    },
    {
        name: "Ghee & Oils",
        hindiName: "शुद्ध घी व तेल",
        slug: "ghee-oils",
        description: "Vedic bilona cow ghee & cold pressed oils",
        image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80",
        iconFamily: "MaterialCommunityIcons",
        iconName: "food-variant",
        displayOrder: 3,
        subs: ["Bilona Ghee", "Cold Pressed Mustard Oil"]
    },
    {
        name: "Organic Pulses & Atta",
        hindiName: "दालें और आटा",
        slug: "pulses",
        description: "Unpolished organic dals, chakki atta & grains",
        image: "https://images.unsplash.com/photo-1585994192701-f15598285568?auto=format&fit=crop&w=600&q=80",
        iconFamily: "MaterialCommunityIcons",
        iconName: "seed-outline",
        displayOrder: 4,
        subs: ["Unpolished Dal", "Chakki Atta & Rice"]
    }
];

const DEFAULT_SERVICES = [
    {
        serviceType: "electrician",
        title: "Expert Electrician & Repair",
        hindiTitle: "इलेक्ट्रीशियन व मोटर रिपेयर",
        tag: "ON-DEMAND REPAIR",
        description: "Farm tube-well starter motor, home wiring, inverters, switches & repair works.",
        baseCharge: 99,
        chargeLabel: "Visit ₹99",
        iconFamily: "MaterialCommunityIcons",
        iconName: "flash-alert",
        color: "#d97706",
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80",
        isEmergencyDefault: false,
        displayOrder: 1
    },
    {
        serviceType: "doctor",
        title: "Doctor & Veterinary Appointment",
        hindiTitle: "डॉक्टर व पशु चिकित्सक",
        tag: "CERTIFIED CARE",
        description: "Doorstep consultations & clinic visits by certified medical doctors and animal veterinary experts.",
        baseCharge: 199,
        chargeLabel: "Consult ₹199",
        iconFamily: "FontAwesome5",
        iconName: "user-md",
        color: "#059669",
        image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80",
        isEmergencyDefault: false,
        displayOrder: 2
    },
    {
        serviceType: "ambulance",
        title: "24/7 Emergency Ambulance",
        hindiTitle: "24/7 आपातकालीन एम्बुलेंस",
        tag: "CRITICAL EMERGENCY",
        description: "Instant oxygen-equipped medical ambulance dispatch with trained paramedic support within 10-15 mins.",
        baseCharge: 0,
        chargeLabel: "Instant Dispatch",
        iconFamily: "FontAwesome5",
        iconName: "ambulance",
        color: "#dc2626",
        image: "https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=600&q=80",
        isEmergencyDefault: true,
        displayOrder: 3
    },
    {
        serviceType: "bike",
        title: "Bike Taxi & Parcel Delivery",
        hindiTitle: "बाइक टैक्सी व पार्सल सेवा",
        tag: "RAPID RIDE",
        description: "Quick single passenger ride for local transit, railway station drops & fast parcel delivery.",
        baseCharge: 29,
        chargeLabel: "Starts ₹29",
        iconFamily: "MaterialCommunityIcons",
        iconName: "motorbike",
        color: "#0284c7",
        image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80",
        isEmergencyDefault: false,
        displayOrder: 4
    },
    {
        serviceType: "car",
        title: "Car & Cab Taxi Booking",
        hindiTitle: "कार / टैक्सी कैब सेवा",
        tag: "FOUR WHEELER",
        description: "Comfortable four-wheeler AC car/cab for family travel, airport/railway drops & outstation trips.",
        baseCharge: 149,
        chargeLabel: "Starts ₹149",
        iconFamily: "FontAwesome5",
        iconName: "car-side",
        color: "#7c3aed",
        image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80",
        isEmergencyDefault: false,
        displayOrder: 5
    }
];

const getInitialProductsData = (catMap, subMap) => [
    {
        name: "Pure Desi Milk (A2 Cow / Buffalo)",
        hindiName: "शुद्ध देसी गाय/भैंस का दूध",
        brand: "KrisiMarg Dairy",
        category: catMap["dairy"]?._id,
        categoryName: "Milk & Dairy",
        subcategory: subMap["Fresh Cow & Buffalo Milk"]?._id,
        subcategoryName: "Fresh Cow & Buffalo Milk",
        unit: "1 Litre",
        mrp: 68,
        sellingPrice: 58,
        stockQuantity: 200,
        deliveryTime: "15 mins",
        badgeText: "FARM FRESH",
        image: "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80",
        description: "100% pure unadulterated farm-fresh A2 milk collected every morning and evening.",
        highlights: "Zero preservatives, chilled & hygienic",
        isFeatured: true,
        displayOrder: 1
    },
    {
        name: "Fresh Desi Dahi / Curd",
        hindiName: "ताज़ा गाढ़ा मिट्टी के बर्तन का दही",
        brand: "KrisiMarg Dairy",
        category: catMap["dairy"]?._id,
        categoryName: "Milk & Dairy",
        subcategory: subMap["Curd & Chaach"]?._id,
        subcategoryName: "Curd & Chaach",
        unit: "1 kg",
        mrp: 85,
        sellingPrice: 70,
        stockQuantity: 120,
        deliveryTime: "15 mins",
        badgeText: "BESTSELLER",
        image: "https://images.unsplash.com/photo-1571212515416-fef01fc43637?auto=format&fit=crop&w=600&q=80",
        description: "Thick creamy dahi prepared naturally from pure farm milk.",
        highlights: "Rich probiotic, natural sweet taste",
        isFeatured: true,
        displayOrder: 2
    },
    {
        name: "Farm Fresh Red Tomatoes",
        hindiName: "खेत से ताज़ा तोड़े लाल टमाटर",
        brand: "KrisiMarg Harvest",
        category: catMap["vegetables"]?._id,
        categoryName: "Fresh Vegetables",
        subcategory: subMap["Daily Veggies"]?._id,
        subcategoryName: "Daily Veggies",
        unit: "1 kg",
        mrp: 45,
        sellingPrice: 35,
        stockQuantity: 300,
        deliveryTime: "15 mins",
        badgeText: "EXPRESS",
        image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
        description: "Juicy, naturally ripened red tomatoes directly from local farms.",
        highlights: "Handpicked daily, pesticide-safe",
        isFeatured: true,
        displayOrder: 3
    },
    {
        name: "Fresh Farm Potatoes",
        hindiName: "ताज़ा देसी नए आलू",
        brand: "KrisiMarg Harvest",
        category: catMap["vegetables"]?._id,
        categoryName: "Fresh Vegetables",
        subcategory: subMap["Roots & Onion-Potato"]?._id,
        subcategoryName: "Roots & Onion-Potato",
        unit: "1 kg",
        mrp: 32,
        sellingPrice: 25,
        stockQuantity: 500,
        deliveryTime: "15 mins",
        badgeText: "DAILY ESSENTIALS",
        image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80",
        description: "Grade-A fresh farm potatoes, washed and sorted.",
        highlights: "Cleaned & ready to cook",
        displayOrder: 4
    },
    {
        name: "Organic Green Spinach (Palak)",
        hindiName: "हरी ताज़ी जैविक पालक",
        brand: "KrisiMarg Organic",
        category: catMap["vegetables"]?._id,
        categoryName: "Fresh Vegetables",
        subcategory: subMap["Leafy Greens"]?._id,
        subcategoryName: "Leafy Greens",
        unit: "500 g",
        mrp: 28,
        sellingPrice: 20,
        stockQuantity: 150,
        deliveryTime: "15 mins",
        badgeText: "ORGANIC",
        image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80",
        description: "Fresh morning-harvested crisp green spinach leaves.",
        highlights: "100% organic, triple-sorted",
        displayOrder: 5
    },
    {
        name: "Pure Desi A2 Bilona Cow Ghee",
        hindiName: "शुद्ध वैदिक देसी A2 बिलौना घी",
        brand: "KrisiMarg Vedic",
        category: catMap["ghee-oils"]?._id,
        categoryName: "Ghee & Oils",
        subcategory: subMap["Bilona Ghee"]?._id,
        subcategoryName: "Bilona Ghee",
        unit: "1 kg",
        mrp: 1050,
        sellingPrice: 850,
        stockQuantity: 60,
        deliveryTime: "Same Day",
        badgeText: "PURE A2",
        image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80",
        description: "Traditional wooden bilona churned A2 cow ghee in glass jar.",
        highlights: "Granular texture, rich aroma",
        isFeatured: true,
        displayOrder: 6
    },
    {
        name: "Fresh Malai Paneer",
        hindiName: "ताज़ा मलाईदार सॉफ्ट पनीर",
        brand: "KrisiMarg Dairy",
        category: catMap["dairy"]?._id,
        categoryName: "Milk & Dairy",
        subcategory: subMap["Paneer & Khoya"]?._id,
        subcategoryName: "Paneer & Khoya",
        unit: "250 g",
        mrp: 110,
        sellingPrice: 90,
        stockQuantity: 90,
        deliveryTime: "15 mins",
        badgeText: "SOFT MALAI",
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
        description: "Ultra-soft freshly coagulated cottage cheese made from whole buffalo milk.",
        highlights: "No starch, pure milk paneer",
        displayOrder: 7
    },
    {
        name: "Unpolished Organic Arhar Dal",
        hindiName: "प्राकृतिक बिना पॉलिश की अरहर दाल",
        brand: "KrisiMarg Organic",
        category: catMap["pulses"]?._id,
        categoryName: "Organic Pulses & Atta",
        subcategory: subMap["Unpolished Dal"]?._id,
        subcategoryName: "Unpolished Dal",
        unit: "1 kg",
        mrp: 145,
        sellingPrice: 120,
        stockQuantity: 250,
        deliveryTime: "15 mins",
        badgeText: "UNPOLISHED",
        image: "https://images.unsplash.com/photo-1585994192701-f15598285568?auto=format&fit=crop&w=600&q=80",
        description: "Chemical-free unpolished toor/arhar dal with natural nutrition intact.",
        highlights: "Quick cooking, high protein",
        displayOrder: 8
    }
];

// Ensures store has baseline defaults ONLY on first initialization (never re-seeds after Admin deletes test data!)
const ensureSeededStoreData = async (forceSeed = false) => {
    if (!getIsConnected()) return;

    let cfg = await StoreConfig.findOne({ key: "default_store_config" });
    if (!cfg) {
        cfg = await StoreConfig.create({ ...DEFAULT_CONFIG, hasInitializedSeed: false });
    }

    if (cfg.hasInitializedSeed && !forceSeed) {
        return;
    }

    const catMap = {};
    const subMap = {};

    let existingCats = await StoreCategory.find();
    if (existingCats.length === 0) {
        for (const c of DEFAULT_CATEGORIES) {
            const createdCat = await StoreCategory.create({
                name: c.name,
                hindiName: c.hindiName,
                slug: c.slug,
                description: c.description,
                image: c.image,
                iconFamily: c.iconFamily,
                iconName: c.iconName,
                displayOrder: c.displayOrder
            });
            catMap[c.slug] = createdCat;

            for (let i = 0; i < c.subs.length; i++) {
                const subName = c.subs[i];
                const createdSub = await StoreSubcategory.create({
                    name: subName,
                    category: createdCat._id,
                    image: c.image,
                    displayOrder: i + 1
                });
                subMap[subName] = createdSub;
            }
        }
    } else {
        existingCats.forEach(c => {
            if (c.slug) catMap[c.slug] = c;
        });
        const existingSubs = await StoreSubcategory.find();
        existingSubs.forEach(s => {
            if (s.name) subMap[s.name] = s;
        });
    }

    const prodCount = await StoreProduct.countDocuments();
    if (prodCount === 0) {
        const seedProds = getInitialProductsData(catMap, subMap).map(p => ({
            ...p,
            discountPercent: p.mrp > p.sellingPrice ? Math.round(((p.mrp - p.sellingPrice) / p.mrp) * 100) : 0,
            images: [p.image]
        }));
        await StoreProduct.insertMany(seedProds);
    }

    const srvCount = await StoreService.countDocuments();
    if (srvCount === 0) {
        await StoreService.insertMany(DEFAULT_SERVICES);
    }

    cfg.hasInitializedSeed = true;
    await cfg.save();
};

/**
 * Clear all testing/sample products, categories & subcategories so Admin can add real items without auto re-seeding
 * DELETE /api/store/clear-test-data
 */
exports.clearTestingData = async (req, res) => {
    try {
        await checkDB();
        if (!getIsConnected()) {
            return res.status(503).json({ success: false, message: "Database unavailable" });
        }

        const { clearOrders } = req.query;
        await Promise.all([
            StoreProduct.deleteMany({}),
            StoreCategory.deleteMany({}),
            StoreSubcategory.deleteMany({})
        ]);

        if (clearOrders === "true") {
            await Order.deleteMany({});
        }

        await StoreConfig.findOneAndUpdate(
            { key: "default_store_config" },
            { hasInitializedSeed: true },
            { upsert: true }
        );

        res.json({
            success: true,
            message: "All testing store products, categories & subcategories have been deleted cleanly!"
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.restoreSampleData = async (req, res) => {
    try {
        await checkDB();
        await ensureSeededStoreData(true);
        res.json({ success: true, message: "Sample store data restored." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const sanitizeConfigForCustomer = (cfg) => {
    const obj = cfg && typeof cfg.toObject === "function" ? cfg.toObject() : { ...cfg };
    if (Array.isArray(obj.paymentGateways)) {
        obj.paymentGateways = obj.paymentGateways
            .filter(g => g.isEnabled !== false)
            .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
            .map(g => ({
                id: g.id,
                code: g.code,
                title: g.title,
                subtitle: g.subtitle,
                icon: g.icon,
                color: g.color,
                isEnabled: g.isEnabled,
                upiId: g.upiId,
                merchantName: g.merchantName,
                publicKey: g.publicKey, // Never leak secretKey publicly
                mode: g.mode,
                instructions: g.instructions,
                extraFee: g.extraFee || 0
            }));
    }
    if (Array.isArray(obj.deliverySlots)) {
        obj.deliverySlots = obj.deliverySlots.filter(s => s.isActive !== false);
    }
    if (Array.isArray(obj.helplines)) {
        obj.helplines = obj.helplines.filter(h => h.isActive !== false);
    }
    return obj;
};

/**
 * Cloudinary / Base64 Image Upload for Store (Products, Categories, Subcategories, Services, Banners)
 * POST /api/store/upload-image
 */
exports.uploadStoreImage = async (req, res) => {
    try {
        const { imageStr, folder = "krisimarg_store" } = req.body;
        if (!imageStr) {
            return res.status(400).json({ success: false, message: "Image data is required" });
        }

        try {
            const uploadResponse = await cloudinary.uploader.upload(imageStr, {
                folder,
                transformation: [{ width: 1000, height: 1000, crop: "limit" }]
            });

            return res.json({
                success: true,
                message: "Image uploaded to Cloudinary successfully!",
                url: uploadResponse.secure_url,
                public_id: uploadResponse.public_id
            });
        } catch (cloudErr) {
            console.warn("Cloudinary upload warning:", cloudErr.message);
            if (typeof imageStr === "string" && imageStr.startsWith("data:image/") && imageStr.length <= 550000) {
                return res.json({
                    success: true,
                    message: "Image saved using inline optimization",
                    url: imageStr
                });
            }
            throw cloudErr;
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Image upload failed: " + error.message
        });
    }
};

const getFallbackBootstrapPayload = () => {
    const fallbackCats = DEFAULT_CATEGORIES.map((c, idx) => ({
        _id: `cat_${idx + 1}`,
        name: c.name,
        hindiName: c.hindiName,
        slug: c.slug,
        image: c.image,
        iconFamily: c.iconFamily,
        iconName: c.iconName,
        displayOrder: c.displayOrder,
        isActive: true,
        subcategories: c.subs.map((s, sIdx) => ({ _id: `sub_${idx}_${sIdx}`, name: s, category: `cat_${idx + 1}`, image: c.image }))
    }));
    const fallbackProds = getInitialProductsData({}, {}).map((p, idx) => ({
        ...p,
        _id: `prod_${idx + 1}`,
        discountPercent: p.mrp > p.sellingPrice ? Math.round(((p.mrp - p.sellingPrice) / p.mrp) * 100) : 0,
        images: [p.image]
    }));
    const fallbackSrvs = DEFAULT_SERVICES.map((s, idx) => ({ ...s, _id: `srv_${idx + 1}`, isActive: true }));
    return {
        config: sanitizeConfigForCustomer(DEFAULT_CONFIG),
        categories: fallbackCats,
        products: fallbackProds,
        services: fallbackSrvs
    };
};

/**
 * Customer App Single-Call Dynamic Bootstrap
 * GET /api/store/bootstrap
 */
exports.getStoreBootstrap = async (req, res) => {
    try {
        await checkDB();

        if (!getIsConnected()) {
            return res.json({
                success: true,
                source: "fallback",
                data: getFallbackBootstrapPayload()
            });
        }

        await ensureSeededStoreData();

        const [configDoc, categories, subcategories, products, services] = await Promise.all([
            StoreConfig.findOne({ key: "default_store_config" }),
            StoreCategory.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }),
            StoreSubcategory.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }),
            StoreProduct.find({ isActive: true }).sort({ displayOrder: 1, createdAt: -1 }),
            StoreService.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 })
        ]);

        const categoriesWithSubs = categories.map(cat => ({
            ...cat.toObject(),
            subcategories: subcategories.filter(s => String(s.category) === String(cat._id))
        }));

        res.json({
            success: true,
            source: "database",
            data: {
                config: sanitizeConfigForCustomer(configDoc || DEFAULT_CONFIG),
                categories: categoriesWithSubs,
                subcategories,
                products,
                services
            }
        });
    } catch (error) {
        console.error("Bootstrap Error:", error);
        res.json({
            success: true,
            source: "fallback",
            data: getFallbackBootstrapPayload()
        });
    }
};

// ================= STORE CATEGORIES & SUBCATEGORIES =================

exports.getCategories = async (req, res) => {
    try {
        await checkDB();
        if (!getIsConnected()) {
            return res.json({ success: true, data: DEFAULT_CATEGORIES });
        }
        await ensureSeededStoreData();
        const categories = await StoreCategory.find().sort({ displayOrder: 1, createdAt: -1 });
        const subcategories = await StoreSubcategory.find().sort({ displayOrder: 1, createdAt: -1 });
        const result = categories.map(cat => ({
            ...cat.toObject(),
            subcategories: subcategories.filter(s => String(s.category) === String(cat._id))
        }));
        res.json({ success: true, count: result.length, data: result });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createCategory = async (req, res) => {
    try {
        await checkDB();
        const category = await StoreCategory.create(req.body);
        res.status(201).json({ success: true, message: "Store category created", data: category });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;
        const category = await StoreCategory.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        if (!category) return res.status(404).json({ success: false, message: "Category not found" });
        res.json({ success: true, message: "Store category updated", data: category });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;
        await StoreSubcategory.deleteMany({ category: id });
        const deleted = await StoreCategory.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ success: false, message: "Category not found" });
        res.json({ success: true, message: "Store category and subcategories deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getSubcategories = async (req, res) => {
    try {
        await checkDB();
        const { categoryId } = req.query;
        const filter = categoryId ? { category: categoryId } : {};
        const subs = await StoreSubcategory.find(filter).populate("category", "name").sort({ displayOrder: 1 });
        res.json({ success: true, count: subs.length, data: subs });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createSubcategory = async (req, res) => {
    try {
        await checkDB();
        const payload = { ...req.body, category: req.body.category || req.body.categoryId };
        if (!payload.category) {
            return res.status(400).json({ success: false, message: "Parent category is required" });
        }
        const sub = await StoreSubcategory.create(payload);
        res.status(201).json({ success: true, message: "Store subcategory created", data: sub });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateSubcategory = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;
        const sub = await StoreSubcategory.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        if (!sub) return res.status(404).json({ success: false, message: "Subcategory not found" });
        res.json({ success: true, message: "Store subcategory updated", data: sub });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteSubcategory = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;
        const deleted = await StoreSubcategory.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ success: false, message: "Subcategory not found" });
        res.json({ success: true, message: "Store subcategory deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ================= ZEPTO-STYLE STORE PRODUCTS =================

exports.getProducts = async (req, res) => {
    try {
        await checkDB();
        if (!getIsConnected()) {
            return res.json({ success: true, data: getInitialProductsData({}, {}) });
        }
        await ensureSeededStoreData();
        const { category, subcategory, search, activeOnly } = req.query;
        const filter = {};
        if (category && mongoose.Types.ObjectId.isValid(category)) filter.category = category;
        if (subcategory && mongoose.Types.ObjectId.isValid(subcategory)) filter.subcategory = subcategory;
        if (activeOnly === "true") filter.isActive = true;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { hindiName: { $regex: search, $options: "i" } },
                { brand: { $regex: search, $options: "i" } },
                { categoryName: { $regex: search, $options: "i" } }
            ];
        }
        const products = await StoreProduct.find(filter)
            .populate("category", "name hindiName slug")
            .populate("subcategory", "name hindiName slug")
            .sort({ displayOrder: 1, createdAt: -1 });
        res.json({ success: true, count: products.length, data: products });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createProduct = async (req, res) => {
    try {
        await checkDB();
        const body = { ...req.body };

        if (body.category && mongoose.Types.ObjectId.isValid(body.category)) {
            const cat = await StoreCategory.findById(body.category);
            if (cat) body.categoryName = cat.name;
        }
        if (body.subcategory && mongoose.Types.ObjectId.isValid(body.subcategory)) {
            const sub = await StoreSubcategory.findById(body.subcategory);
            if (sub) body.subcategoryName = sub.name;
        }

        const product = await StoreProduct.create(body);
        res.status(201).json({ success: true, message: "Store product created successfully", data: product });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;
        const body = { ...req.body };

        if (body.category && mongoose.Types.ObjectId.isValid(body.category)) {
            const cat = await StoreCategory.findById(body.category);
            if (cat) body.categoryName = cat.name;
        }
        if (body.subcategory && mongoose.Types.ObjectId.isValid(body.subcategory)) {
            const sub = await StoreSubcategory.findById(body.subcategory);
            if (sub) body.subcategoryName = sub.name;
        } else if (body.subcategory === "" || body.subcategory === null) {
            body.subcategory = undefined;
            body.subcategoryName = "";
        }

        const mrpNum = Number(body.mrp || body.sellingPrice || 0);
        const sellNum = Number(body.sellingPrice || 0);
        body.mrp = mrpNum < sellNum ? sellNum : mrpNum;
        body.discountPercent = body.mrp > sellNum ? Math.round(((body.mrp - sellNum) / body.mrp) * 100) : 0;

        const product = await StoreProduct.findByIdAndUpdate(id, body, { new: true, runValidators: true });
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.json({ success: true, message: "Store product updated successfully", data: product });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;
        const deleted = await StoreProduct.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ success: false, message: "Product not found" });
        res.json({ success: true, message: "Store product deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ================= DYNAMIC ON-DEMAND SERVICES CATALOG =================

exports.getServicesCatalog = async (req, res) => {
    try {
        await checkDB();
        if (!getIsConnected()) {
            return res.json({ success: true, data: DEFAULT_SERVICES });
        }
        await ensureSeededStoreData();
        const services = await StoreService.find().sort({ displayOrder: 1, createdAt: 1 });
        res.json({ success: true, count: services.length, data: services });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createServiceItem = async (req, res) => {
    try {
        await checkDB();
        const srv = await StoreService.create(req.body);
        res.status(201).json({ success: true, message: "Service added to catalog", data: srv });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateServiceItem = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;
        const srv = await StoreService.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        if (!srv) return res.status(404).json({ success: false, message: "Service not found" });
        res.json({ success: true, message: "Service updated", data: srv });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteServiceItem = async (req, res) => {
    try {
        await checkDB();
        const { id } = req.params;
        await StoreService.findByIdAndDelete(id);
        res.json({ success: true, message: "Service removed" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ================= DYNAMIC STORE CONFIG & PAYMENT GATEWAYS =================

exports.getPublicConfig = async (req, res) => {
    try {
        await checkDB();
        if (!getIsConnected()) {
            return res.json({ success: true, data: sanitizeConfigForCustomer(DEFAULT_CONFIG) });
        }
        await ensureSeededStoreData();
        const cfg = await StoreConfig.findOne({ key: "default_store_config" });
        res.json({ success: true, data: sanitizeConfigForCustomer(cfg || DEFAULT_CONFIG) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getAdminConfig = async (req, res) => {
    try {
        await checkDB();
        if (!getIsConnected()) {
            return res.json({ success: true, data: DEFAULT_CONFIG });
        }
        await ensureSeededStoreData();
        const cfg = await StoreConfig.findOne({ key: "default_store_config" });
        res.json({ success: true, data: cfg || DEFAULT_CONFIG });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateStoreConfig = async (req, res) => {
    try {
        await checkDB();
        const update = { ...req.body, key: "default_store_config" };
        const cfg = await StoreConfig.findOneAndUpdate(
            { key: "default_store_config" },
            update,
            { new: true, upsert: true, runValidators: true }
        );
        res.json({ success: true, message: "Store settings & payment gateways updated!", data: cfg });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ================= STORE CHECKOUT / RAZORPAY ORDER CREATION =================

exports.createCheckoutRazorpayOrder = async (req, res) => {
    try {
        await checkDB();
        const { amount, customerName, customerMobile } = req.body;
        const cfg = getIsConnected() ? await StoreConfig.findOne({ key: "default_store_config" }) : null;
        const rzGateway = (cfg?.paymentGateways || []).find(g => g.code === "razorpay" && g.isEnabled);

        const keyId = rzGateway?.publicKey || process.env.RAZORPAY_KEY_ID || "rzp_test_TilkpmSAP3Z4bk";
        const keySecret = rzGateway?.secretKey || process.env.RAZORPAY_KEY_SECRET || "KKjSc6A5UnuAJk0b9BtEeOzh";

        const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const order = await razorpay.orders.create({
            amount: Math.round((Number(amount) || 1) * 100),
            currency: "INR",
            receipt: `store_${Date.now()}`,
            notes: { customerName: customerName || "", customerMobile: customerMobile || "" }
        });

        res.json({ success: true, order, keyId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message || "Razorpay order creation failed" });
    }
};

exports.verifyCheckoutRazorpayPayment = async (req, res) => {
    try {
        await checkDB();
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
        const cfg = getIsConnected() ? await StoreConfig.findOne({ key: "default_store_config" }) : null;
        const rzGateway = (cfg?.paymentGateways || []).find(g => g.code === "razorpay");
        const keySecret = rzGateway?.secretKey || process.env.RAZORPAY_KEY_SECRET || "KKjSc6A5UnuAJk0b9BtEeOzh";

        const hmac = crypto.createHmac("sha256", keySecret);
        hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
        const generated = hmac.digest("hex");

        if (generated !== razorpay_signature) {
            return res.status(400).json({ success: false, message: "Invalid Razorpay payment signature" });
        }

        if (orderId && getIsConnected()) {
            await Order.findOneAndUpdate(
                { orderId },
                {
                    paymentStatus: "paid",
                    paymentDetails: {
                        razorpayOrderId: razorpay_order_id,
                        razorpayPaymentId: razorpay_payment_id
                    }
                }
            );
        }

        res.json({ success: true, message: "Payment verified successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ================= SEPARATE STORE CUSTOMER SCHEMA AUTH & ADMIN CRUD =================

const signCustomerToken = (customerId) => {
    const secret = process.env.JWT_SECRET || "krisimarg_store_secret_key";
    return jwt.sign({ id: customerId, type: "store_customer" }, secret, { expiresIn: "30d" });
};

const formatCustomerPayload = (doc) => ({
    _id: doc._id,
    id: doc._id,
    name: doc.name,
    phone: doc.phone,
    mobile: doc.phone,
    email: doc.email,
    address: doc.address || "",
    city: doc.city || "",
    pincode: doc.pincode || "",
    location: doc.location || {},
    addresses: doc.addresses || [],
    totalOrders: doc.totalOrders || 0,
    totalBookings: doc.totalBookings || 0,
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt,
    lastLoginAt: doc.lastLoginAt
});

exports.registerStoreCustomer = async (req, res) => {
    try {
        await checkDB();
        const { name, phone, mobile, email, password, address, city, pincode, location } = req.body;
        const cleanPhone = (phone || mobile || "").toString().replace(/\D/g, "").slice(-10);
        const cleanEmail = (email || "").toString().trim().toLowerCase();

        if (!name || cleanPhone.length < 10 || !cleanEmail || !password || password.length < 4) {
            return res.status(400).json({
                success: false,
                message: "Name, 10-digit Phone Number, Email, and Password (min 4 chars) are required."
            });
        }

        const existing = await StoreCustomer.findOne({
            $or: [{ phone: cleanPhone }, { email: cleanEmail }]
        });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: existing.phone === cleanPhone
                    ? "This phone number is already registered. Please sign in."
                    : "This email address is already registered. Please sign in."
            });
        }

        const initialAddresses = [];
        if (address && address.trim()) {
            initialAddresses.push({
                label: "Home",
                fullAddress: address.trim(),
                city: (city || "").trim(),
                pincode: (pincode || "").trim(),
                latitude: location?.latitude || null,
                longitude: location?.longitude || null,
                isDefault: true
            });
        }

        const created = await StoreCustomer.create({
            name: name.trim(),
            phone: cleanPhone,
            email: cleanEmail,
            password,
            address: (address || "").trim(),
            city: (city || "").trim(),
            pincode: (pincode || "").trim(),
            location: location && location.latitude ? { ...location, updatedAt: new Date() } : {},
            addresses: initialAddresses,
            lastLoginAt: new Date()
        });

        const token = signCustomerToken(created._id);
        res.status(201).json({
            success: true,
            message: "Customer account registered successfully!",
            token,
            data: formatCustomerPayload(created)
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message || "Registration failed" });
    }
};

exports.loginStoreCustomer = async (req, res) => {
    try {
        await checkDB();
        const { identifier, phone, mobile, email, password } = req.body;
        const loginId = (identifier || phone || mobile || email || "").toString().trim();

        if (!loginId || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter Phone Number or Email, and Password."
            });
        }

        const digits = loginId.replace(/\D/g, "").slice(-10);
        const query = loginId.includes("@")
            ? { email: loginId.toLowerCase() }
            : { $or: [{ phone: digits || loginId }, { email: loginId.toLowerCase() }] };

        const customer = await StoreCustomer.findOne(query).select("+password");
        if (!customer) {
            return res.status(401).json({
                success: false,
                message: "Customer account not found. Please register first."
            });
        }

        if (customer.isActive === false) {
            return res.status(403).json({
                success: false,
                message: "Your account has been suspended by Admin."
            });
        }

        const matched = await customer.matchPassword(password);
        if (!matched) {
            return res.status(401).json({
                success: false,
                message: "Incorrect password. Please try again."
            });
        }

        customer.lastLoginAt = new Date();
        await customer.save();

        const token = signCustomerToken(customer._id);
        res.json({
            success: true,
            message: "Signed in successfully!",
            token,
            data: formatCustomerPayload(customer)
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message || "Login failed" });
    }
};

exports.updateStoreCustomerLocation = async (req, res) => {
    try {
        await checkDB();
        const { customerId, phone, address, city, pincode, location, name } = req.body;

        let customer = null;
        if (customerId && mongoose.Types.ObjectId.isValid(customerId)) {
            customer = await StoreCustomer.findById(customerId);
        } else if (phone) {
            customer = await StoreCustomer.findOne({ phone: phone.toString().replace(/\D/g, "").slice(-10) });
        }

        if (!customer) {
            return res.status(404).json({ success: false, message: "Customer profile not found" });
        }

        if (name) customer.name = name.trim();
        if (address !== undefined) customer.address = address.trim();
        if (city !== undefined) customer.city = city.trim();
        if (pincode !== undefined) customer.pincode = pincode.trim();
        if (location && location.latitude && location.longitude) {
            customer.location = {
                latitude: Number(location.latitude),
                longitude: Number(location.longitude),
                formattedAddress: location.formattedAddress || customer.address || "",
                updatedAt: new Date()
            };
        }

        await customer.save();
        res.json({
            success: true,
            message: "Customer address & location updated",
            data: formatCustomerPayload(customer)
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getAllStoreCustomersAdmin = async (req, res) => {
    try {
        await checkDB();
        if (!getIsConnected()) {
            return res.json({ success: true, count: 0, data: [] });
        }
        const { search } = req.query;
        const filter = {};
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { city: { $regex: search, $options: "i" } }
            ];
        }
        const customers = await StoreCustomer.find(filter).sort({ createdAt: -1 });
        res.json({
            success: true,
            count: customers.length,
            data: customers.map(formatCustomerPayload)
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.toggleStoreCustomerStatus = async (req, res) => {
    try {
        await checkDB();
        const customer = await StoreCustomer.findById(req.params.id);
        if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });
        customer.isActive = !customer.isActive;
        await customer.save();
        res.json({
            success: true,
            message: `Customer ${customer.isActive ? "activated" : "blocked"}`,
            data: formatCustomerPayload(customer)
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteStoreCustomer = async (req, res) => {
    try {
        await checkDB();
        await StoreCustomer.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Customer deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ================= MULTIPLE ADDRESSES CRUD PER CUSTOMER =================

const findCustomerByReq = async (req) => {
    const { customerId, phone } = req.body.customerId || req.body.phone ? req.body : req.query;
    if (customerId && mongoose.Types.ObjectId.isValid(customerId)) {
        return StoreCustomer.findById(customerId);
    }
    if (phone) {
        return StoreCustomer.findOne({ phone: phone.toString().replace(/\D/g, "").slice(-10) });
    }
    return null;
};

exports.addCustomerAddress = async (req, res) => {
    try {
        await checkDB();
        const customer = await findCustomerByReq(req);
        if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });

        const { label = "Home", fullAddress, city = "", pincode = "", landmark = "", latitude = null, longitude = null, isDefault = false } = req.body;
        if (!fullAddress || !fullAddress.trim()) {
            return res.status(400).json({ success: false, message: "Full address is required" });
        }

        const shouldBeDefault = Boolean(isDefault || customer.addresses.length === 0);
        if (shouldBeDefault) {
            customer.addresses.forEach(a => { a.isDefault = false; });
        }

        customer.addresses.push({
            label: label.trim(),
            fullAddress: fullAddress.trim(),
            city: city.trim(),
            pincode: pincode.trim(),
            landmark: landmark.trim(),
            latitude: latitude ? Number(latitude) : null,
            longitude: longitude ? Number(longitude) : null,
            isDefault: shouldBeDefault
        });

        if (shouldBeDefault) {
            customer.address = fullAddress.trim();
            if (city.trim()) customer.city = city.trim();
            if (pincode.trim()) customer.pincode = pincode.trim();
            if (latitude && longitude) {
                customer.location = { latitude: Number(latitude), longitude: Number(longitude), formattedAddress: fullAddress.trim(), updatedAt: new Date() };
            }
        }

        await customer.save();
        res.status(201).json({
            success: true,
            message: "Address saved successfully!",
            data: formatCustomerPayload(customer)
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateCustomerAddress = async (req, res) => {
    try {
        await checkDB();
        const customer = await findCustomerByReq(req);
        if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });

        const addr = customer.addresses.id(req.params.addressId);
        if (!addr) return res.status(404).json({ success: false, message: "Address not found" });

        const { label, fullAddress, city, pincode, landmark, latitude, longitude, isDefault } = req.body;
        if (label !== undefined) addr.label = label.trim();
        if (fullAddress !== undefined) addr.fullAddress = fullAddress.trim();
        if (city !== undefined) addr.city = city.trim();
        if (pincode !== undefined) addr.pincode = pincode.trim();
        if (landmark !== undefined) addr.landmark = landmark.trim();
        if (latitude !== undefined) addr.latitude = latitude ? Number(latitude) : null;
        if (longitude !== undefined) addr.longitude = longitude ? Number(longitude) : null;

        if (isDefault) {
            customer.addresses.forEach(a => { a.isDefault = String(a._id) === String(addr._id); });
            customer.address = addr.fullAddress;
            if (addr.city) customer.city = addr.city;
            if (addr.pincode) customer.pincode = addr.pincode;
            if (addr.latitude && addr.longitude) {
                customer.location = { latitude: addr.latitude, longitude: addr.longitude, formattedAddress: addr.fullAddress, updatedAt: new Date() };
            }
        }

        await customer.save();
        res.json({ success: true, message: "Address updated", data: formatCustomerPayload(customer) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteCustomerAddress = async (req, res) => {
    try {
        await checkDB();
        const customer = await findCustomerByReq(req);
        if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });

        const addr = customer.addresses.id(req.params.addressId);
        if (!addr) return res.status(404).json({ success: false, message: "Address not found" });
        const wasDefault = addr.isDefault;
        addr.deleteOne();

        if (wasDefault && customer.addresses.length > 0) {
            customer.addresses[0].isDefault = true;
            customer.address = customer.addresses[0].fullAddress;
            customer.city = customer.addresses[0].city || "";
        }

        await customer.save();
        res.json({ success: true, message: "Address removed", data: formatCustomerPayload(customer) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
