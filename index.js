const { 
  Client, 
  GatewayIntentBits, 
  REST, 
  Routes, 
  SlashCommandBuilder,
  PermissionsBitField
} = require('discord.js');

const TOKEN = "ENTER_YOUR_TOKEN_HERE";
const CLIENT_ID = "ENTER_YOUR_BOT_CLIENT_ID_HERE";
const GUILD_ID = "ENTER_YOUR_SERVER_ID_HERE";

//  USE ONLY SPECIFIC ROLE FOR /ban or something
const ALLOWED_ROLE = "ENTER_OWNER_ROLE_ID_HERE";

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const commands = [
  new SlashCommandBuilder()
    .setName('obfuscator')
    .setDescription('Lua obfuscator')
    .addAttachmentOption(opt =>
      opt.setName('file').setDescription('txt dosya').setRequired(true)
    ),

  new SlashCommandBuilder().setName('lock').setDescription('Kanal kilitler'),
  new SlashCommandBuilder().setName('unlock').setDescription('Kanal açar'),

  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Kullanıcı banlar')
    .addUserOption(opt =>
      opt.setName('user').setDescription('Kullanıcı').setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('mute')
    .setDescription('bot mutes someone')
    .addUserOption(opt =>
      opt.setName('user').setDescription('Kullanıcı').setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('say')
    .setDescription('Bot sents a message')
    .addStringOption(opt =>
      opt.setName('text').setDescription('Yazı').setRequired(true)
    )
];

const rest = new REST({ version: '10' }).setToken(TOKEN);

// LOAD COMMANDS
(async () => {
  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands.map(cmd => cmd.toJSON()) }
  );
  console.log("commands are ready");
})();

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  // ROLE CONTROL
  if (!interaction.member.roles.cache.has(ALLOWED_ROLE)) {
    return interaction.reply({
      content: "you cant use this command",
      ephemeral: true
    });
  }

  //  OBFUSCATOR
  if (interaction.commandName === 'obfuscator') {
    const file = interaction.options.getAttachment('file');

    const res = await fetch(file.url);
    const text = await res.text();

    const encoded = Buffer.from(text).toString('base64');

    const output =
`local b='${encoded}'
local d=game:GetService("HttpService"):Base64Decode(b)
loadstring(d)()`;

    return interaction.reply({
      files: [{ attachment: Buffer.from(output), name: "obfuscated.lua" }]
    });
  }

  // LOCK
  if (interaction.commandName === 'lock') {
    await interaction.channel.permissionOverwrites.edit(
      interaction.guild.roles.everyone,
      { SendMessages: false }
    );
    return interaction.reply("🔒 its locked");
  }

  //  UNLOCK
  if (interaction.commandName === 'unlock') {
    await interaction.channel.permissionOverwrites.edit(
      interaction.guild.roles.everyone,
      { SendMessages: true }
    );
    return interaction.reply("🔓 its unlocked");
  }

  //  BAN
  if (interaction.commandName === 'ban') {
    const user = interaction.options.getUser('user');
    await interaction.guild.members.ban(user.id);
    return interaction.reply(`${user.tag} banned`);
  }

  // MUTE
  if (interaction.commandName === 'mute') {
    const user = interaction.options.getUser('user');
    const member = await interaction.guild.members.fetch(user.id);

    await member.timeout(10 * 60 * 1000);
    return interaction.reply(`${user.tag} muted`);
  }

  //  SAY
  if (interaction.commandName === 'say') {
    const text = interaction.options.getString('text');

    await interaction.reply({ content: "sent message", ephemeral: true });
    await interaction.channel.send(text);
  }
});

client.once('ready', () => {
  console.log(`Bot is ready: ${client.user.tag}`);
});

client.login(TOKEN);
