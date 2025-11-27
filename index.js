const express = require("express");
const cors = require("cors");
require("dotenv").config();
const client = require("./db/connect");

const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const cartRouters = require("./routes/cartRouters");
const orderRouter = require("./routes/orderRouter");

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 3000;

async function run() {
    try {
        await client.connect();
        console.log("Connected to MongoDB!");

        app.use("/products", productRoutes(client));
        app.use("/users", userRoutes(client));
        app.use("/users/wishlist", wishlistRoutes(client));
        app.use("/users/cartlist", cartRouters(client));
        app.use("/orders", orderRouter(client));

        app.get("/", (req, res) => {
            res.send("Shofnity-e-commerce-server is running");
        });

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    } catch (err) {
        console.error(err);
    }
}

run();
