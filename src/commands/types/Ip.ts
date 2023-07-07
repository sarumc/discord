import {CommandInteraction, MessageEmbed } from "discord.js";
import { message } from "../../utils/Utils";
import { SlashCommandBuilder } from "@discordjs/builders";

import Command from "../Command";

import * as config from "../../../resources/config.json";
import Client from "../../Client";

const client: Client = Client.instance;

export default class Ip extends Command {
    public readonly usage = `/${message("cmd-ip-name")}`;
    
    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-ip-name"))
        .setDescription(message("cmd-ip-desc"))

    public async run(cmd: CommandInteraction) : Promise<void> {
        if(cmd.channelId != config.discord.channels.cm_commands) {
            await cmd.reply({ content: message("not-in-commands", [config.discord.channels.cm_commands ?? ""]), ephemeral: true });
            return;
        }

        if(client.user !== null) {
            await cmd.reply({ embeds: [
                new MessageEmbed()
                    .setTitle("Server informations")
                    .setColor("BLUE")
                    .addFields(
                        { name: "IP", value: config.ip },
                        { name: "Port", value: String(config.port) }
                    )
            ]});
        }
    }
}