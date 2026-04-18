const mongoose = require("mongoose");

const scrapSchema = new mongoose.Schema({
    userEmail: { type: String, required: true },
    material: { type: String, required: true },
    weight: { type: Number, required: true },
    address: { type: String, required: true },
    status: { type: String, default: "Pending" } // Useful for later when admins process the scrap
}, { timestamps: true });

module.exports = mongoose.model("Scrap", scrapSchema);