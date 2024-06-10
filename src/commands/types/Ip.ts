import { CommandInteraction, MessageEmbed } from "discord.js";
import { message } from "../../utils/Utils";
import {SlashCommandBuilder, SlashCommandOptionsOnlyBuilder} from "@discordjs/builders";

import Command from "../Command";
import * as config from "../../../resources/config.json";
import Client from "../../Client";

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

    private createServerInfoEmbed(): MessageEmbed {
        return new MessageEmbed()
            .setTitle("Server Information")
            .setColor("BLUE")
            .addFields(
                { name: "IP", value: config.ip },
                { name: "Port", value: String(config.port) }
            )
        ;
    }
}
