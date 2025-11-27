const express = require("express");
const client = require("../db/connect");
const router = express.Router();
module.exports = (client)=>{
    const getCartCollection = (userId) => {
        return client.db("usersdb").collection(`cart_${userId}`);
    };
    router.get("/:userId", async (req, res) => {
        try {
            const userId = req.params.userId;
            const list = await getCartCollection(userId).find().toArray();
            res.send(list);
        } catch (err) {
            res.status(500).send({ error: "Failed to fetch cartlist" });
        }
    });

    router.post("/:userId", async (req, res) => {
        try {
            const userId = req.params.userId;
            const { productId } = req.body;
            const cartList = getCartCollection(userId);

            const exists = await cartList.findOne({ productId });

            if (exists) {
                return res.status(400).json({ error: "Already in Cart" });
            }

            const result = await cartList.insertOne({
                productId,
                addedAt: new Date(),
            });

            res.send(result);
        } catch {
            res.status(500).send({ error: "Failed to add to wishlist" });
        }
    });
     // Delete
    router.delete("/:userId/:productId", async (req, res) => {
        try {
            const { userId, productId } = req.params;
            const cartList = getCartCollection(userId);

            const result = await cartList.deleteOne({ productId });

            if (result.deletedCount === 0)
                return res.status(404).json({ error: "Item not found" });

            res.send({ message: "Removed from wishlist", result });
        } catch {
            res.status(500).send({ error: "Failed to remove wishlist item" });
        }
    });
    return router;
}