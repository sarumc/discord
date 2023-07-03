import { ChatInputCommandInteraction, Colors, SlashCommandBuilder } from "discord.js";
import { getFormattedDate, linearSearch, message } from "../../utils/Utils";

import Client from "../../Client";
import Command from "../Command";

import * as config from "../../../resources/config.json";
import { EmbedBuilder } from "@discordjs/builders";

const client: Client = Client.instance;

export default class Ping extends Command {
    public readonly usage = `/${message("cmd-ping-name")}`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-ping-name"))
        .setDescription(message("cmd-ping-desc"))

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        const start = new Date().getMilliseconds();

        if(!linearSearch(Client.instance.getTeam(), cmd.member?.user.id)) {
            await cmd.reply({
                content: message("missing-permissions"),
                ephemeral: true
            })

            return;
        }
        
        if(cmd.channelId != config.discord.channels.cm_commands) {
            await cmd.reply({ content: message("not-in-commands", [config.discord.channels.cm_commands ?? ""]), ephemeral: true });
            return;
        }

        if(client.user !== null) {
            await cmd.reply({
                embeds: [
                    new EmbedBuilder()
                        .setTitle("Latencies")
                        .setColor(Colors.Blue)
                        .addFields(
                            { name: "API", value: `${Math.round(client.ws.ping)} ms` },
                            { name: "Bot", value: `${(new Date().getMilliseconds() - start)} ms` },
                            { name: "Uptime", value: String(client.uptime) }
                        )
                ]
            });
        }
    }
}