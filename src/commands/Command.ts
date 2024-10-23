import { CommandInteraction, GuildMember } from "discord.js";
import {SlashCommandOptionsOnlyBuilder, SlashCommandSubcommandsOnlyBuilder} from "discord.js/builders";
import { message } from "../utils/Utils.ts";
import * as config from "../../resources/config.json" with { type: "json" };

export default abstract class Command {
    public abstract readonly slashCommand: SlashCommandOptionsOnlyBuilder | SlashCommandSubcommandsOnlyBuilder;
    public abstract readonly usage: string;
    protected abstract readonly requiredRoles: string[];

    get name(): string {
        return this.slashCommand.name;
    }

    get className(): string {
        return (<any>this).constructor.name;
    }

    get description(): string {
        return this.slashCommand.description;
    }

    get getUsage(): string {
        return this.usage;
    }

    protected async validateMember(cmd: CommandInteraction): Promise<boolean> {
        if (!cmd.member || !(cmd.member instanceof GuildMember)) {
            await cmd.reply({ content: message("missing-permissions"), ephemeral: true });
            return false;
        }

        return true;
    }

    private async validateCommand(cmd: CommandInteraction): Promise<boolean> {
        if (cmd.channelId !== config.default.discord.channels.cm_commands) {
            await cmd.reply({ content: message("not-in-commands", [config.default.discord.channels.cm_commands ?? ""]), ephemeral: true });
            return false;
        }

        return true;
    }

    protected async validatePermissions(cmd: CommandInteraction): Promise<boolean> {
        if(this.requiredRoles.length === 0) return true;

        const member = cmd.member as GuildMember;
        const hasPermission = this.requiredRoles.some(role => member.roles.cache.has(role));

        if (!hasPermission) {
            await cmd.reply({ content: message("missing-permissions"), ephemeral: true });
            return false;
        }

        return true;
    }

    public async execute(cmd: CommandInteraction): Promise<void> {
        if (await this.validateMember(cmd) && await this.validateCommand(cmd) && await this.validatePermissions(cmd)) {
            this.run(cmd);
        }
    }

    protected abstract run(cmd: CommandInteraction): void;
}