import {
    SlashCommandBuilder,
    SlashCommandOptionsOnlyBuilder,
    ChannelType,
    CommandInteractionOptionResolver,
    CommandInteraction,
    GuildMember,
    User,
    TextChannel,
    SlashCommandNumberOption,
    SlashCommandUserOption
} from "discord.js";
import { message } from "../../utils/Utils.ts";

import Command from "../Command.ts";
import Logger from "../../utils/Logger.ts";
import StringBuilder from "../../utils/StringBuilder.ts";

import * as config from "../../../resources/config.json" with { type: "json" };

export default class Clean extends Command {
    public readonly usage = `/${message("cmd-clean-name")} [${message("cmd-clean-options-user-name")}] [${message("cmd-clean-options-count-name")}]`;

    protected readonly requiredRoles: string[] = [
        config.default.discord.roles.mod,
        config.default.discord.roles.admin,
        config.default.discord.roles.owner
    ];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-clean-name"))
        .setDescription(message("cmd-clean-desc"))
        .addUserOption((userOption: SlashCommandUserOption) =>
            userOption
                .setName(message("cmd-clean-options-user-name"))
                .setDescription(message("cmd-clean-options-user-desc"))
                .setRequired(false)
        )
        .addNumberOption((numberOption: SlashCommandNumberOption) =>
            numberOption
                .setName(message("cmd-clean-options-count-name"))
                .setDescription(message("cmd-clean-options-count-desc"))
                .setMinValue(1)
                .setMaxValue(100)
                .setRequired(false)
        )
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        if (!(cmd.member instanceof GuildMember)) return; // is it really necessary to check this since we handle it in Command.ts ?

        const user: User | null = (cmd.options as CommandInteractionOptionResolver).getUser(message("cmd-clean-options-user-name"));
        const number: number | null = (cmd.options as CommandInteractionOptionResolver).getNumber(message("cmd-clean-options-count-name")) ?? 10;
        const channel = cmd.channel as TextChannel;

        if (channel.type !== ChannelType.GuildText) {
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