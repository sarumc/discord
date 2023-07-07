import { CommandInteraction, MessageEmbed } from "discord.js";
import { fetchBedrockServer, getFormattedDate, message } from "../../utils/Utils";
import { SlashCommandBuilder } from "@discordjs/builders";

import Command from "../Command";
import Client from "../../Client";

import * as config from "../../../resources/config.json";
import {Color} from "chalk";

const client: Client = Client.instance;

export default class ServerStatus extends Command {
    public readonly usage = `/${message("cmd-serverstatus-name")}`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-serverstatus-name"))
        .setDescription(message("cmd-serverstatus-desc")
    )

    public async run(cmd: CommandInteraction) : Promise<void> {
        if(cmd.channelId != config.discord.channels.cm_commands) {
            await cmd.reply({ content: message("not-in-commands", [config.discord.channels.cm_commands ?? ""]), ephemeral: true });
            return;
        }

        const serverInfo = await fetchBedrockServer(config.ip);
        if(client.user !== null) {
            if(serverInfo.online) {
                await cmd.reply({ embeds: [
                    new MessageEmbed()
                        .setTitle("Server status")
                        .setColor("BLUE")
                        .addFields(
                            { name: "IP", value: config.ip },
                            { name: "Port", value: String(config.port) },
                            { name: "Joueurs", value: `${serverInfo.players.online}/${serverInfo.players.max}`},
                            { name: "Version", value: serverInfo.version }
                        )
                ]});
            } else {
                await cmd.reply({ 
                    content: message("server-offline"), ephemeral: true
                });
            }
        }
    }
}