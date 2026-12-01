const express = require("express");
const router = express.Router();
const storeController = require("../controllers/store.controller");

// Public Customer App Bootstrap & Config
router.get("/bootstrap", storeController.getStoreBootstrap);
router.get("/config", storeController.getPublicConfig);

// Image upload to Cloudinary
router.post("/upload-image", storeController.uploadStoreImage);

// Admin Config & Payment Gateways
router.get("/admin/config", storeController.getAdminConfig);
router.put("/config", storeController.updateStoreConfig);

// Store Categories & Subcategories
router.get("/categories", storeController.getCategories);
router.post("/categories", storeController.createCategory);
router.put("/categories/:id", storeController.updateCategory);
router.delete("/categories/:id", storeController.deleteCategory);

router.get("/subcategories", storeController.getSubcategories);
router.post("/subcategories", storeController.createSubcategory);
router.put("/subcategories/:id", storeController.updateSubcategory);
router.delete("/subcategories/:id", storeController.deleteSubcategory);

// Zepto-Style Store Products
router.get("/products", storeController.getProducts);
router.post("/products", storeController.createProduct);
router.put("/products/:id", storeController.updateProduct);
router.delete("/products/:id", storeController.deleteProduct);

// Dynamic On-Demand Services Catalog
router.get("/services", storeController.getServicesCatalog);
router.post("/services", storeController.createServiceItem);
router.put("/services/:id", storeController.updateServiceItem);
router.delete("/services/:id", storeController.deleteServiceItem);

// Store Checkout Payment Gateway Helpers
router.post("/checkout/create-razorpay-order", storeController.createCheckoutRazorpayOrder);
router.post("/checkout/verify-razorpay-payment", storeController.verifyCheckoutRazorpayPayment);

// Clear testing data & optional sample restore
router.delete("/clear-test-data", storeController.clearTestingData);
router.post("/restore-sample-data", storeController.restoreSampleData);

// Separate Store Customer Auth, Auto-Location, Multiple Addresses & Admin Customer Directory
router.post("/customers/register", storeController.registerStoreCustomer);
router.post("/customers/login", storeController.loginStoreCustomer);
router.put("/customers/location", storeController.updateStoreCustomerLocation);
router.post("/customers/addresses", storeController.addCustomerAddress);
router.put("/customers/addresses/:addressId", storeController.updateCustomerAddress);
router.delete("/customers/addresses/:addressId", storeController.deleteCustomerAddress);
router.get("/customers", storeController.getAllStoreCustomersAdmin);
router.patch("/customers/:id/toggle", storeController.toggleStoreCustomerStatus);
router.delete("/customers/:id", storeController.deleteStoreCustomer);

module.exports = router;
