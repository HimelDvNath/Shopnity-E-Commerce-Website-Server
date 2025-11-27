const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");

module.exports = (client) => {
    const productCollection = client.db("productdb").collection("product");

    // Get all
    router.get("/", async (req, res) => {
        const result = await productCollection.find().toArray();
        res.send(result);
    });

    // Get one
    router.get("/:id", async (req, res) => {
        const id = req.params.id;
        const result = await productCollection.findOne({
            _id: new ObjectId(id),
        });
        res.send(result);
    });

    //update product
    router.patch('/:id', async(req, res)=>{
        try {
            const id = req.params.id;
            const filter = {_id: new ObjectId(id)};
            const updateFields = req.body;

            const updatedDoc = {
                $set: updateFields
            };

            const result = await productCollection.updateOne(filter, updatedDoc);
            
            res.send(result);
        } catch (error) {
            console.error("Error in PATCH:", error);
            res.status(500).send({ error: "Internal server error" });
        }
    });
    
    // Add product
    router.post("/", async (req, res) => {
        const newProduct = req.body;
        const result = await productCollection.insertOne(newProduct);
        res.send(result);
    });

    //delete product
    router.delete('/:id', async(req, res)=>{
      const id =  req.params.id;
      const query = {_id: new ObjectId(id)}
      const result = await productCollection.deleteOne(query)
      res.send(result)
    })

    return router;
};
