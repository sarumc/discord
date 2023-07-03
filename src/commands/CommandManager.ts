import { Collection, Guild } from "discord.js";
import { readdirSync } from "fs";
import Client from "../Client";
import Logger from "../utils/Logger";
import Command from "./Command";

export default class CommandManager {

    public readonly commands: Collection<string, Command> = new Collection();

    constructor() {
        new Promise(async(resolve, reject) => {
            const files = readdirSync(`${__dirname}/types`).filter(file => file.endsWith(".ts") || file.endsWith(".js"));

            for (const file of files) {
                const dynamicImport = await import(`./types/${file}`);
                const command: Command = new dynamicImport.default();
    
                this.commands.set(command.name, command);
            }

            Client.instance.on("interactionCreate", async interaction => {
                if (!interaction.isChatInputCommand()) return;
    
                const command = this.commands.get(interaction.commandName);
    
                if (command) command.run(interaction);
            });
        })
    }

    public async register() : Promise<void> {
        const guilds: Promise<Guild>[] = Client.instance.getGuilds();

        for(let i: number = 0; i < guilds.length; ++i) {
            await(await Client.instance.getGuilds()[i]).commands.set(
                this.commands.map(cmd => cmd.slashCommand.toJSON())
            )
        }

        Logger.info("Successfully registered application (/) commands")
    }

    // TODO : unregister
}