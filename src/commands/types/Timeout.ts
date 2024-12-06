import {
    SlashCommandBuilder,
    CommandInteraction,
    GuildMember,
    EmbedBuilder,
    User,
    Colors,
    SlashCommandUserOption,
    SlashCommandStringOption,
    SlashCommandBooleanOption,
    CommandInteractionOptionResolver
} from "discord.js";
import { getFormattedDate, getMinecraftUsername, isServerOnline, message, sendRCONCommand, sendToHorus } from "../../utils/Utils.ts";
import Command from "../Command.ts";
import * as config from "../../../resources/config.json" with { type: "json" };
import Logger from "../../utils/Logger.ts";
import ms from "ms";

export default class Timeout extends Command {
    public readonly usage = `/${message("cmd-timeout-name")} <${message("cmd-timeout-options-user-name")}> [${message("cmd-timeout-options-duration-name")}] [${message("cmd-timeout-options-reason-name")}] [${message("cmd-timeout-options-ing-name")}]`;
    public readonly requiredRoles: string[] = [config.default.discord.roles.staff];

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-timeout-name"))
        .setDescription(message("cmd-timeout-desc"))
        .addUserOption((userOption: SlashCommandUserOption) =>
            userOption
                .setName(message("cmd-timeout-options-user-name"))
                .setDescription(message("cmd-timeout-options-user-desc"))
                .setRequired(true)
        )
        .addStringOption((durationOption: SlashCommandStringOption) =>
            durationOption
                .setName(message("cmd-timeout-options-duration-name"))
                .setDescription(message("cmd-timeout-options-duration-desc"))
                .setRequired(true)
        )
        .addStringOption((reasonOption: SlashCommandStringOption) =>
            reasonOption
                .setName(message("cmd-timeout-options-reason-name"))
                .setDescription(message("cmd-timeout-options-reason-desc"))
                .setRequired(false)
        )
        .addBooleanOption((ingOption: SlashCommandBooleanOption) =>
            ingOption
                .setName(message("cmd-timeout-options-ing-name"))
                .setDescription(message("cmd-timeout-options-ing-desc"))
                .setRequired(false)
        );

    public async run(cmd: CommandInteraction): Promise<void> {
        const user: User | null = (cmd.options as CommandInteractionOptionResolver).getUser(message("cmd-timeout-options-user-name"));
        const duration: string | null = (cmd.options as CommandInteractionOptionResolver).getString(message("cmd-timeout-options-duration-name")) ?? "10m";
        const reason: string | null = (cmd.options as CommandInteractionOptionResolver).getString(message("cmd-timeout-options-reason-name")) ?? "No reason provided";
        const ing: boolean | null = (cmd.options as CommandInteractionOptionResolver).getBoolean(message("cmd-timeout-options-ing-name")) ?? false;

        if (!user) return;

        if (ing) {
            if(await isServerOnline(config.default.ip, config.default.rcon.port)) {
                await this.handleRCONTimeout(user, duration, reason);
            } else {
                Logger.error("The server is not online");
                await cmd.reply({ content: message("server-offline"), ephemeral: true });
            }
        } else {
            await this.handleDiscordTimeout(cmd, user, duration, reason);
        }
    }

    private async handleDiscordTimeout(cmd: CommandInteraction, user: User, duration: string, reason: string): Promise<void> {
        try {
            await this.sendTimeoutMessageToHorus(cmd, user, duration, reason);
            await this.sendTimeoutMessageToUser(cmd, user, duration, reason);
            await cmd.reply({ content: message("timeout-message", [user.username]), ephemeral: true });

            const member = await cmd.guild?.members.fetch(user.id);
            if (member) {
                await member.timeout(ms(duration), reason);
            }
        } catch (error) {
            Logger.error(error);
        }
    }

    private async sendTimeoutMessageToHorus(cmd: CommandInteraction, user: User, duration: string, reason: string): Promise<void> {
        if (!(!(cmd.member instanceof GuildMember) || cmd.member.partial)) {
            await user.send({
                embeds: [
                    new EmbedBuilder()
                        .setTitle(message("timeout-message", [user.username ?? "unknown"]))
                        .addFields(
                            {name: "Reason", value: reason},
                            {name: "Duration", value: duration},
                            {name: "Mods", value: `<@${cmd.member.id}>`},
                            {name: "Platform", value: "Discord"}
                        )
                        .setFooter({text: `ID : ${user.id} ・ ${getFormattedDate()}`})
                        .setColor(Colors.Blue)
                ],
            });
        }
    }

    private async sendTimeoutMessageToUser(cmd: CommandInteraction, user: User, duration: string, reason: string): Promise<void> {
        if (!(!(cmd.member instanceof GuildMember) || cmd.member.partial)) {
            await user.send({
                embeds: [
                    new EmbedBuilder()
                        .setTitle(message("player-timeout-message", [user.username ?? "unknown"]))
                        .addFields(
                            {name: "Reason", value: reason},
                            {name: "Duration", value: duration},
                            {name: "Mods", value: `<@${cmd.member.id}>`},
                            {name: "Platform", value: "Discord"}
                        )
                        .setFooter({text: `ID : ${user.id} ・ ${getFormattedDate()}`})
                        .setColor(Colors.Blue)
                ],
            });
        }
    }

    private async handleRCONTimeout(user: User, duration: string, reason: string): Promise<void> {        
        try {
            const minecraftUsername = getMinecraftUsername(user);
            await sendRCONCommand(`/mute ${minecraftUsername} ${duration} ${reason}`);
        } catch (error) {
            Logger.error(error);
        }
    }
}