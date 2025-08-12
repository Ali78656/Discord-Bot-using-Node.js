require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
const OpenAI = require("openai");
const mongoose = require("mongoose");
const URL = require("./models/URL"); // Import the URL model

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

//

const geminiClient = new OpenAI({
  baseURL: "https://generativelanguage.googleapis.com/v1beta/",
  apiKey: process.env.GEMINI_API_KEY, // Load Gemini API key from .env file
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  if (message.content.startsWith("create")) {
    const url = message.content.split("create")[1]?.trim();

    if (!url) {
      return message.reply("Please provide a URL after 'create'.");
    }

    // Generate a simple short ID (you might want a more robust method)
    const shortId = Math.random().toString(36).substring(2, 8);

    try {
      await URL.create({
        shortId: shortId,
        redirectURL: url,
      });
      const fullShortenedUrl = `${process.env.BASE_URL}${shortId}`;
      return message.reply(`Your shortened URL is: ${fullShortenedUrl}`);
    } catch (error) {
      console.error("Error saving URL to database:", error);
      return message.reply("Sorry, I couldn't shorten the URL at this moment.");
    }
  }

  if (message.content.startsWith("ai")) {
    const question = message.content.split("ai")[1]?.trim();

    if (!question) {
      return message.reply("Please provide a question after 'ai'.");
    }

    try {
      const completion = await geminiClient.chat.completions.create({
        messages: [{ role: "user", content: question }],
        model: "gemini-1.5-flash", // Using Gemini model
      });
      return message.reply(completion.choices[0].message.content);
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      return message.reply(
        "Sorry, I couldn't get an answer from Gemini AI at this moment."
      );
    }
  }

  // Default message handler
  if (message.content.toLowerCase() === "hi") {
    return message.reply("Hello! How can I assist you today?");
  }

  console.log("New message received:", message.content);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isCommand()) return;

  if (interaction.commandName === "ping") {
    await interaction.reply("Pong!");
  }
});

client.login(process.env.DISCORD_TOKEN);
