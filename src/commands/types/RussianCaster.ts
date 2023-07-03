import { ChatInputCommandInteraction, GuildMember, TextInputStyle } from "discord.js";
import { ActionRowBuilder, ModalBuilder, SlashCommandBuilder, TextInputBuilder} from "@discordjs/builders";
import { message } from "../../utils/Utils";

import Command from "../Command";

import * as config from "../../../resources/config.json";

export default class RussianCaster extends Command {
    public readonly usage = `/${message("cmd-russiancaster-name")}`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-russiancaster-name"))
        .setDescription(message("cmd-russiancaster-desc"))

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        if(cmd.member instanceof GuildMember) {
            if(!cmd.member.roles.cache.has(config.discord.roles.staff)) {
                await cmd.reply({
                    content: message("missing-permissions"),
                    ephemeral: true
                })
    
                return;
            }
        }
        
        const modal = new ModalBuilder()
            .setTitle(message("cmd-russiancaster-modal-title"))
            .setCustomId(config.discord.interactions["russian-caster"])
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