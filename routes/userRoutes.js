// myMongodb.js
const express = require("express");
const router = express.Router();

module.exports = (client) => {
  const usersCollection = client.db("usersdb").collection("user");

  // Get all users
  router.get("/", async (req, res) => {
    try {
      const users = await usersCollection.find().toArray();
      res.json(users);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Add new user
  router.post("/", async (req, res) => {
    try {
      const newUser = req.body;
      const result = await usersCollection.insertOne(newUser);
      res.json(result);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to add user" });
    }
  });
  //delete user
  router.delete("/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const result = await usersCollection.deleteOne({ email });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "User not found in MongoDB" });
    }
    res.json({ message: "User deleted successfully from MongoDB", email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete user from MongoDB" });
  }
});

  return router;
};
