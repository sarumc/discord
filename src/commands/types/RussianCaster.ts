import { ChatInputCommandInteraction, TextInputStyle } from "discord.js";
import { linearSearch, message } from "../../utils/Utils";
import * as config from "../../../resources/config.json";
import { ActionRowBuilder, ModalBuilder, SlashCommandBuilder, TextInputBuilder} from "@discordjs/builders";
import Client from "../../Client";
import Command from "../Command";

export default class RussianCaster extends Command {
    
    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-russiancaster-name"))
        .setDescription(message("cmd-russiancaster-desc"))

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        if(!linearSearch(Client.instance.getTeam(), cmd.member?.user.id)) {
            cmd.reply({
                content: message("missing-permissions"),
                ephemeral: true
            })

            return;
        }

        const modal = new ModalBuilder()
            .setTitle(message("cmd-russiancaster-modal-title"))
            .setCustomId(config.id.interactions["russian-caster"])
            .addComponents(
                new ActionRowBuilder<TextInputBuilder>().addComponents(
                    new TextInputBuilder()
                        .setCustomId("title")
                        .setStyle(TextInputStyle.Short)
                        .setRequired(false)
                        .setLabel(message("cmd-russiancaster-modal-input-title-label"))
                        .setPlaceholder(message("cmd-russiancaster-modal-input-title-placeholder"))
                ),

                new ActionRowBuilder<TextInputBuilder>().addComponents(
                    new TextInputBuilder()
                        .setCustomId("choices")
                        .setStyle(TextInputStyle.Paragraph)
                        .setRequired(true)
                        .setLabel(message("cmd-russiancaster-modal-input-choices-label"))
                        .setPlaceholder(message("cmd-russiancaster-modal-input-choices-placeholder"))
                ),
            );

        await cmd.showModal(modal)
    }
}