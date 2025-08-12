require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const URL = require("./models/URL");

const app = express();
const PORT = process.env.PORT || 8002;

// MongoDB Connection (reuse the URI from .env)
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Server connected to MongoDB"))
  .catch((err) => console.error("Server MongoDB connection error:", err));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Redirection route
app.get("/:shortId", async (req, res) => {
  const { shortId } = req.params;
  try {
    const entry = await URL.findOne({ shortId });
    if (entry) {
      return res.redirect(entry.redirectURL);
    } else {
      return res.status(404).send("URL not found");
    }
  } catch (error) {
    console.error("Error fetching URL:", error);
    return res.status(500).send("Server error");
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
