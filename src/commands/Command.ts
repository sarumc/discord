import { SlashCommandBuilder, SlashCommandSubcommandsOnlyBuilder } from "@discordjs/builders";
import { CommandInteraction } from "discord.js";

export default abstract class Command {
    public abstract readonly slashCommand: Omit<SlashCommandBuilder, "addSubcommand" | "addSubcommandGroup"> | SlashCommandSubcommandsOnlyBuilder;
    public abstract readonly usage: string;

    get name(): string {
        return this.slashCommand.name;
    }

    get className() : string {
        return (<any>this).constructor.name;
    }

    get description(): string {
        return this.slashCommand.description;
    }

    get getUsage() : string {
        return this.usage;
    }

    public abstract run(command: CommandInteraction) : void;
}