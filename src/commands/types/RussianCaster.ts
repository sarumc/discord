import {
    CommandInteraction,
    GuildMember,
    MessageActionRow,
    Modal,
    ModalActionRowComponent,
    TextInputComponent
} from "discord.js";
import { SlashCommandBuilder } from "@discordjs/builders";
import { message } from "../../utils/Utils";

import Command from "../Command";

import * as config from "../../../resources/config.json";

export default class RussianCaster extends Command {
    public readonly usage = `/${message("cmd-russiancaster-name")}`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-russiancaster-name"))
        .setDescription(message("cmd-russiancaster-desc"))

    public async run(cmd: CommandInteraction) : Promise<void> {
        if(cmd.member instanceof GuildMember) {
            if(!cmd.member.roles.cache.has(config.discord.roles.staff)) {
                await cmd.reply({
                    content: message("missing-permissions"),
                    ephemeral: true
                })
    
                return;
            }
        }
        
        const modal = new Modal()
            .setTitle(message("cmd-russiancaster-modal-title"))
            .setCustomId(config.discord.interactions["russian-caster"])
            .addComponents(
                new MessageActionRow<ModalActionRowComponent>().addComponents(
                    new TextInputComponent()
                        .setCustomId("title")
                        .setStyle("SHORT")
                        .setRequired(false)
                        .setLabel(message("cmd-russiancaster-modal-input-title-label"))
                        .setPlaceholder(message("cmd-russiancaster-modal-input-title-placeholder"))
                ),

                new MessageActionRow<ModalActionRowComponent>().addComponents(
                    new TextInputComponent()
                        .setCustomId("choices")
                        .setStyle("SHORT")
                        .setRequired(true)
                        .setLabel(message("cmd-russiancaster-modal-input-choices-label"))
                        .setPlaceholder(message("cmd-russiancaster-modal-input-choices-placeholder"))
                ),
            );

        await cmd.showModal(modal)
    }
}