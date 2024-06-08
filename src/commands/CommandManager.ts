import { Collection, Guild} from "discord.js";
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
                if (!interaction.isCommand()) return;
    
                const command = this.commands.get(interaction.commandName);
    
                if (command) await command.execute(interaction);
            });
        })
    }

    public async register() : Promise<void> {
        const guild: Promise<Guild> = Client.instance.getCommunityGuild();

        await(await guild).commands.set(
            this.commands.map(cmd => cmd.slashCommand.toJSON())
        )

        Logger.info("Successfully registered application (/) commands")
    }

    public async unregister() : Promise<void> {
        this.commands.forEach((value, key, map) => {
            delete require.cache[require.resolve(`./${value.className}.ts`)];
            this.commands.delete(value.name);
        })

        Logger.info("Successfully unregistered application (/) commands")
    }

    public async reload() : Promise<void> {
        await this.unregister();
        await this.register();

        Logger.info("Successfully reloaded application (/) commands")
    }
}