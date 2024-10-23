import { message, sendToHorus } from "../../utils/Utils.ts";
import {SlashCommandBuilder, SlashCommandOptionsOnlyBuilder} from "discord.js/builders";
import { CommandInteraction } from "discord.js";
import Command from "../Command.ts";
import Logger from "../../utils/Logger.ts";
import * as config from "../../../resources/config.json" with { type: "json" };
import process from "node:process";

export default class Reboot extends Command {
    public readonly usage = `/${message("cmd-reboot-name")}`;

    protected readonly requiredRoles: string[] = [config.default.discord.roles.owner];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-reboot-name"))
        .setDescription(message("cmd-reboot-desc"))
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        try {
            await this.reboot(cmd);
        } catch (error) {
            Logger.error(`Failed to reboot: ${error}`);
            await cmd.reply({ content: message("reboot-failed"), ephemeral: true });
        }
    }

    private async reboot(cmd: CommandInteraction): Promise<void> {
        const { user } = cmd;

        await sendToHorus(message("reboot", [user.id ?? "Unknown"]));
        Logger.warn(message("reboot", [user.id ?? "Unknown"]));

        await cmd.reply({ content: message("reboot", [user.id ?? "Unknown"]) });
        cmd.client.destroy();
        process.exit(1);
    }
}
