import {CommandInteraction, MessageActionRow, MessageButton, MessageEmbed} from "discord.js";
import {getFormattedDate, message, sendToHorus} from "../../utils/Utils";
import { SlashCommandBuilder } from "@discordjs/builders";

import Command from "../Command";
import Client from "../../Client";

import * as config from "../../../resources/config.json";

const client: Client = Client.instance;

export default class Tickets extends Command {
    public readonly usage = `/${message("cmd-tickets-name")}`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-tickets-name"))
        .setDescription(message("cmd-tickets-desc"))

        .addSubcommand(subcommandGroup =>
            subcommandGroup.setName(message("cmd-tickets-sub-setup-name"))
                .setDescription(message("cmd-tickets-sub-setup-desc"))

                .addChannelOption(chanOpt =>
                    chanOpt.setName(message("cmd-tickets-sub-setup-options-channel-name"))
                        .setDescription(message("cmd-tickets-sub-setup-options-channel-desc"))
                )
        )

        .addSubcommand(subcommandGroup =>
            subcommandGroup.setName(message("cmd-tickets-sub-close-name"))
                .setDescription(message("cmd-tickets-sub-close-desc"))
        )

    public async run(cmd: CommandInteraction) : Promise<void> {
        switch(cmd.options.getSubcommand()) {
            case message("cmd-tickets-sub-setup-name"):
                if(cmd.channelId != config.discord.channels.cm_commands) {
                    await cmd.reply({ content: message("not-in-commands", [config.discord.channels.cm_commands ?? ""]), ephemeral: true });
                    return;
                }

                if(config.discord.tickets_setup) {
                    await cmd.reply({ content: message("tickets-already-setup"), ephemeral: true });
                    return;
                }

                const channel = cmd.options.getChannel(message("cmd-tickets-sub-setup-options-channel-name"));
                if(channel) {
                    if (channel.type !== "GUILD_TEXT") return;

                    await channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor("BLUE")
                                .setTitle("Tickets system")
                                .setDescription("")
                                .setFooter({ text: `Setup the ・ ${getFormattedDate()}` })

                        ], components: [
                            new MessageActionRow().addComponents(
                                new MessageButton()
                                    .setCustomId(config.discord.interactions["report-button"])
                                    .setLabel("Report")
                                    .setStyle(1),

                                new MessageButton()
                                    .setCustomId(config.discord.interactions["partner-button"])
                                    .setLabel("Partner")
                                    .setStyle(1),

                                new MessageButton()
                                    .setCustomId(config.discord.interactions["help-button"])
                                    .setLabel("Help")
                                    .setStyle(1)
                            )
                        ]
                    });
                }

                config.discord.tickets_setup = true;
                await sendToHorus("Ticket panel set to true");

                break;

            case message("cmd-tickets-sub-close-name"):
                return;
        }
    }
}