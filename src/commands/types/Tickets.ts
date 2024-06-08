import { CommandInteraction, MessageActionRow, MessageButton, MessageEmbed } from "discord.js";
import { getFormattedDate, message, sendToHorus } from "../../utils/Utils";
import {
    SlashCommandAssertions,
    SlashCommandBuilder,
    SlashCommandOptionsOnlyBuilder,
    SlashCommandSubcommandsOnlyBuilder
} from "@discordjs/builders";
import Command from "../Command";
import * as config from "../../../resources/config.json";

export default class Tickets extends Command {
    public readonly usage = `/${message("cmd-tickets-name")}`;

    protected readonly requiredRoles: string[] = [config.discord.roles.owner];

    public readonly slashCommand: SlashCommandSubcommandsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-tickets-name"))
        .setDescription(message("cmd-tickets-desc"))
        .addSubcommand(subcommand =>
            subcommand
                .setName(message("cmd-tickets-sub-setup-name"))
                .setDescription(message("cmd-tickets-sub-setup-desc"))
                .addChannelOption(option =>
                    option
                        .setName(message("cmd-tickets-sub-setup-options-channel-name"))
                        .setDescription(message("cmd-tickets-sub-setup-options-channel-desc"))
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName(message("cmd-tickets-sub-close-name"))
                .setDescription(message("cmd-tickets-sub-close-desc"))
        );

    public async run(cmd: CommandInteraction): Promise<void> {
        switch (cmd.options.getSubcommand()) {
            case message("cmd-tickets-sub-setup-name"):
                await this.setupTickets(cmd);
                break;

            case message("cmd-tickets-sub-close-name"):
                return;

            default:
                await cmd.reply({ content: "Invalid subcommand.", ephemeral: true });
        }
    }

    private async setupTickets(cmd: CommandInteraction): Promise<void> {
        if (config.discord.tickets_setup) {
            await cmd.reply({ content: message("tickets-already-setup"), ephemeral: true });
            return;
        }

        const channel = cmd.options.getChannel(message("cmd-tickets-sub-setup-options-channel-name"));
        if (!channel || channel.type !== "GUILD_TEXT") {
            return;
        }

        await channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor("BLUE")
                    .setTitle("Tickets system")
                    .setDescription("")
                    .setFooter({ text: `Setup the ・ ${getFormattedDate()}` })
            ],
            components: [
                new MessageActionRow().addComponents(
                    new MessageButton()
                        .setCustomId(config.discord.interactions["report-button"])
                        .setLabel("Report")
                        .setStyle("PRIMARY"),
                    new MessageButton()
                        .setCustomId(config.discord.interactions["partner-button"])
                        .setLabel("Partner")
                        .setStyle("PRIMARY"),
                    new MessageButton()
                        .setCustomId(config.discord.interactions["help-button"])
                        .setLabel("Help")
                        .setStyle("PRIMARY")
                )
            ]
        });

        config.discord.tickets_setup = true;
        await sendToHorus("Ticket panel set to true");
    }
}