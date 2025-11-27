const express = require("express");
const router = express.Router();

module.exports = (client) => {
    const getWishlistCollection = (userId) => {
        return client.db("usersdb").collection(`wishlist_${userId}`);
    };

    // Get all wishlist items
    router.get("/:userId", async (req, res) => {
        try {
            const userId = req.params.userId;
            const list = await getWishlistCollection(userId).find().toArray();
            res.send(list);
        } catch (err) {
            res.status(500).send({ error: "Failed to fetch wishlist" });
        }
    });

    // Get single item
    router.get("/:userId/:productId", async (req, res) => {
        try {
            const { userId, productId } = req.params;
            const result = await getWishlistCollection(userId).findOne({ productId });
            res.send(result);
        } catch (err) {
            res.status(500).send({ error: "Failed to check wishlist" });
        }
    });

    // Add item
    router.post("/:userId", async (req, res) => {
        try {
            const userId = req.params.userId;
            const { productId } = req.body;
            const wishlist = getWishlistCollection(userId);

            const exists = await wishlist.findOne({ productId });

            if (exists) {
                return res.status(400).json({ error: "Already in wishlist" });
            }

            const result = await wishlist.insertOne({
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
            const wishlist = getWishlistCollection(userId);

            const result = await wishlist.deleteOne({ productId });

            if (result.deletedCount === 0)
                return res.status(404).json({ error: "Item not found" });

            res.send({ message: "Removed from wishlist", result });
        } catch {
            res.status(500).send({ error: "Failed to remove wishlist item" });
        }
    });

    return router;
};
