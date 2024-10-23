import { CommandInteraction, EmbedBuilder, Colors } from "discord.js";
import { message } from "../../utils/Utils.ts";
import {SlashCommandBuilder, SlashCommandOptionsOnlyBuilder} from "discord.js/builders";

import Command from "../Command.ts";
import * as config from "../../../resources/config.json" with { type: "json" };
import Client from "../../Client.ts";

export default class Ip extends Command {
    public readonly usage = `/${message("cmd-ip-name")}`;

    protected readonly requiredRoles: string[] = [];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-ip-name"))
        .setDescription(message("cmd-ip-desc"))
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        if (!Client.instance.user) return;

        const embed = this.createServerInfoEmbed();
        await cmd.reply({ embeds: [embed] });
    }

    private createServerInfoEmbed(): EmbedBuilder {
        return new EmbedBuilder()
            .setTitle("Server Information")
            .setColor(Colors.Blue)
            .addFields(
                { name: "IP", value: config.default.ip },
                { name: "Port", value: String(config.default.port) },
            )
        ;
    }
}
