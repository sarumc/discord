import { ChatInputCommandInteraction, Colors, Role, TextInputStyle } from "discord.js";
import { getFormattedDate, message } from "../../utils/Utils";
import { EmbedBuilder, SlashCommandBuilder } from "@discordjs/builders";

import Command from "../Command";

import * as config from "../../../resources/config.json";
import Client from "../../Client";

const client: Client = Client.instance;

export default class Ip extends Command {
    public readonly usage = `/${message("cmd-ip-name")}`;
    
    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-ip-name"))
        .setDescription(message("cmd-ip-desc"))

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        if(cmd.channelId != config.discord.channels.cm_commands) {
            await cmd.reply({ content: message("not-in-commands", [config.discord.channels.cm_commands ?? ""]), ephemeral: true });
            return;
        }

        if(client.user !== null) {
            await cmd.reply({ embeds: [
                new EmbedBuilder()
                    .setTitle("Server informations")
                    .setColor(Colors.Blue)
                    .addFields(
                        { name: "IP", value: config.ip },
                        { name: "Port", value: String(config.port) }
                    )
            ]});
        }
    }
}