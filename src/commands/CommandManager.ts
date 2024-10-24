import { Collection, Guild} from "discord.js";
import { readdirSync } from "node:fs";
import Client from "../Client.ts";
import Logger from "../utils/Logger.ts";
import Command from "./Command.ts";

import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default class CommandManager {

    public readonly commands: Collection<string, Command> = new Collection();

    constructor() {
        this.loadCommands();
        this.registerInteractionHandler();
    }

    private async loadCommands(): Promise<void> {
        const files = readdirSync(`${__dirname}/types`).filter(file => file.endsWith(".ts") || file.endsWith(".js"));

        for (const file of files) {
            const dynamicImport = await import(`./types/${file}`);
            const command: Command = new dynamicImport.default();

            this.commands.set(command.name, command);
        }
    }

    private registerInteractionHandler(): void {
        Client.instance.on("interactionCreate", async interaction => {
            if (!interaction.isCommand()) return;

            const command = this.commands.get(interaction.commandName);
            if (command) await command.execute(interaction);
        });
    }

    public async register(): Promise<void> {
        const guild: Promise<Guild> = Client.instance.getCommunityGuild();

        await (await guild).commands.set(
            this.commands.map(cmd => cmd.slashCommand.toJSON())
        );

        Logger.info("Successfully registered application (/) commands");
    }
}