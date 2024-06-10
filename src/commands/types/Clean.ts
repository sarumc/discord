import { CommandInteraction, GuildMember, TextChannel, User } from "discord.js";
import { contains, message } from "../../utils/Utils";
import { SlashCommandBuilder, SlashCommandOptionsOnlyBuilder } from "@discordjs/builders";

import Command from "../Command";
import Client from "../../Client";
import Logger from "../../utils/Logger";
import StringBuilder from "../../utils/StringBuilder";

import * as config from "../../../resources/config.json";

export default class Clean extends Command {
    public readonly usage = `/${message("cmd-clean-name")} [${message("cmd-clean-options-user-name")}] [${message("cmd-clean-options-count-name")}]`;

    protected readonly requiredRoles: string[] = [
        config.discord.roles.mod,
        config.discord.roles.admin,
        config.discord.roles.owner
    ];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-clean-name"))
        .setDescription(message("cmd-clean-desc"))
        .addUserOption(userOption => userOption
            .setName(message("cmd-clean-options-user-name"))
            .setDescription(message("cmd-clean-options-user-desc"))
            .setRequired(false)
        )
        .addNumberOption(numberOption => numberOption
            .setName(message("cmd-clean-options-count-name"))
            .setDescription(message("cmd-clean-options-count-desc"))
            .setMinValue(1)
            .setMaxValue(100)
            .setRequired(false)
        )
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        if (!(cmd.member instanceof GuildMember)) return; // is it really necessary to check this since we handle it in Command.ts ?

        const user = cmd.options.getUser(message("cmd-clean-options-user-name"));
        const number = cmd.options.getNumber(message("cmd-clean-options-count-name")) ?? 10;
        const channel = cmd.channel as TextChannel;

        if (channel.type !== "GUILD_TEXT") {
            await cmd.reply({ content: message("need-text-channel"), ephemeral: true });
            return;
        }

        const builder = new StringBuilder();
        builder.append(message("bulk-delete", [cmd.user.id ?? "Someone", number, channel.id ?? "(unknown channel)"]));

        try {
            if (!user) {
                await channel.bulkDelete(number);
            } else {
                const userMessages = (await channel.messages.fetch({ limit: number })).filter((m) => m.author.id === user.id);
                await channel.bulkDelete(userMessages);
                builder.append(` sent by <@${user.id}>`);
            }

            Logger.debug(builder.toString());
            await cmd.reply({ content: builder.toString(), ephemeral: true });
        } catch (ex) {
            Logger.error(message("error-bulk-delete", [String(ex) ?? "Unknown"]));
            await cmd.reply({ content: message("error-bulk-delete", [String(ex) ?? "Unknown"]), ephemeral: true });
        }
    }
}