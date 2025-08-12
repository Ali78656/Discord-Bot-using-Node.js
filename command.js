require("dotenv").config();
const { REST, Routes } = require("discord.js");



// Your slash command
const commands = [
  {
    name: "ping",
    description: "Replies with Pong!",
  },
];

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    const appId = process.env.DISCORD_APP_ID;
    const guildId = process.env.DISCORD_GUILD_ID; // optional: faster dev in a single guild

    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(appId, guildId), {
        body: commands,
      });
    } else {
      await rest.put(Routes.applicationCommands(appId), {
        body: commands,
      });
    }
  } catch (error) {
    console.error("Error registering commands:", error);
  }
})();
