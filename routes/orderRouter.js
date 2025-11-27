// routes/orderRouter.js
const express = require("express");
const { ObjectId } = require("mongodb"); // Add this import
const router = express.Router();

module.exports = (client) => {
    const ordersCollection = client.db("ordersdb").collection("orders");

    // Get all orders
    router.get("/", async (req, res) => {
        try {
            const orders = await ordersCollection.find().toArray();
            res.json(orders);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Failed to fetch orders" });
        }
    });

    // Get each order
    router.get("/:id", async (req, res) => {
        try {
            const id = req.params.id;
            
            // Validate ObjectId
            if (!ObjectId.isValid(id)) {
                return res.status(400).json({ error: "Invalid order ID format" });
            }
            
            const result = await ordersCollection.findOne({
                _id: new ObjectId(id),
            });
            
            if (!result) {
                return res.status(404).json({ error: "Order not found" });
            }
            
            res.json(result);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Failed to fetch order" });
        }
    });

    // Add new order
    router.post("/", async (req, res) => {
        try {
            const newOrder = {
                ...req.body,
                orderDate: new Date().toISOString(),
                status: "pending",
            };

            console.log("Received order data:", newOrder);

            const result = await ordersCollection.insertOne(newOrder);

            res.status(201).json({
                message: "Order created successfully",
                orderId: result.insertedId,
                order: newOrder,
            });
        } catch (err) {
            console.error("Order creation error:", err);
            res.status(500).json({
                error: "Failed to add order",
                details: err.message,
            });
        }
    });

    // Update order status
    router.patch("/:id", async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            // Validate ObjectId
            if (!ObjectId.isValid(id)) {
                return res.status(400).json({ error: "Invalid order ID format" });
            }

            const result = await ordersCollection.updateOne(
                { _id: new ObjectId(id) },
                { $set: { status } }
            );

            if (result.matchedCount === 0) {
                return res.status(404).json({ error: "Order not found" });
            }

            res.json({ 
                message: "Order status updated successfully",
                updated: true 
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ 
                error: "Failed to update order status",
                details: err.message 
            });
        }
    });

    return router;
};