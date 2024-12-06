import {
    CommandInteraction,
    GuildMember,
    User,
    EmbedBuilder,
    Colors,
    ChannelType,
    SlashCommandUserOption,
    SlashCommandStringOption,
    SlashCommandBooleanOption,
    CommandInteractionOptionResolver,
    SlashCommandBuilder
} from "discord.js";
import { getFormattedDate, getMinecraftUsername, isServerOnline, message, sendRCONCommand, sendToHorus } from "../../utils/Utils.ts";
import Command from "../Command.ts";
import * as config from "../../../resources/config.json" with { type: "json" };
import Logger from "../../utils/Logger.ts";
import Client from "../../Client.ts";

export default class Ban extends Command {
    public readonly usage = `/${message("cmd-ban-name")} <${message("cmd-ban-options-user-name")}> [${message("cmd-ban-options-reason-name")}] [${message("cmd-ban-options-ing-name")}]`;

    protected readonly requiredRoles: string[] = [
        config.default.discord.roles.mod,
        config.default.discord.roles.admin,
        config.default.discord.roles.owner,
    ];

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-ban-name"))
        .setDescription(message("cmd-ban-desc"))
        .addUserOption((userOption:SlashCommandUserOption ) =>
            userOption
                .setName(message("cmd-ban-options-user-name"))
                .setDescription(message("cmd-ban-options-user-desc"))
                .setRequired(true)
        )
        .addStringOption((reasonOption: SlashCommandStringOption) =>
            reasonOption
                .setName(message("cmd-ban-options-reason-name"))
                .setDescription(message("cmd-ban-options-reason-desc"))
                .setRequired(false)
        )
        .addBooleanOption((ingOption: SlashCommandBooleanOption ) =>
            ingOption
                .setName(message("cmd-ban-options-ing-name"))
                .setDescription(message("cmd-ban-options-ing-desc"))
                .setRequired(false)
        );

    public async run(cmd: CommandInteraction): Promise<void> {
        const user: User | null = (cmd.options as CommandInteractionOptionResolver).getUser(message("cmd-ban-options-user-name"));
        const reason: string | null = (cmd.options as CommandInteractionOptionResolver).getString(message("cmd-ban-options-reason-name")) || "No reason provided";
        const ing: boolean | null = (cmd.options as CommandInteractionOptionResolver).getBoolean(message("cmd-ban-options-ing-name")) || false;

        if (!user || !(cmd.member instanceof GuildMember) || user.id === cmd.member.id) {
            await cmd.reply({ content: message("self-sanctions"), ephemeral: true });
            return;
        }

        if (ing) {
            if(await isServerOnline(config.default.ip, config.default.rcon.port)) {
                await this.handleRconBan(user, reason);
            } else {
                Logger.error("The server is not online");
                await cmd.reply({ content: message("server-offline"), ephemeral: true });
            }
        } else {
            await this.handleBanAction(cmd, user, reason);
        }
    }

    private async handleBanAction(cmd: CommandInteraction, user: User, reason: string): Promise<void> {
        const horusChannel = await this.fetchHorusChannel();

        if (!horusChannel) return;

        // Send ban notifications
        await sendToHorus(this.createBanEmbed(user, reason));
        await user.send({ embeds: [this.createBanEmbed(user, reason)] });
        await cmd.reply({ content: message("ban-message", [user.id ?? "unknown"]), ephemeral: true });

        // Attempt to ban the member from the guild
        try {
            const member = await cmd.guild?.members.fetch(user.id);
            if(member instanceof GuildMember) await member.ban({ reason: reason });
        } catch (error) {
            Logger.error(error);
        }
    }

    private async handleRconBan(user: User, reason: string): Promise<void> {
        try {            
            const minecraftUsername = getMinecraftUsername(user);
            await sendRCONCommand(`/ban ${minecraftUsername} ${reason}`);
        } catch (error) {
            Logger.error(error);
        }
    }

    private async fetchHorusChannel() {
        const channel = await (await Client.instance.getStaffGuild()).channels.fetch(config.default.discord.channels.horus);
        if (!channel || channel.type !== ChannelType.GuildText) {
            Logger.error(`${config.default.discord.channels.horus} is not a text channel of the Hoku guild`);
            return null;
        }
        return channel;
    }

    private createBanEmbed(user: User, reason: string): EmbedBuilder {
        return new EmbedBuilder()
            .setTitle(message("ban-message", [user.id ?? "unknown"]))
            .addFields(
                { name: "Reason", value: reason || "No reason provided" },
                { name: "Mods", value: `<@${user.id}>` },
                { name: "Platform", value: "Discord" }
            )
            .setFooter({ text: `ID : ${user.id} ・ ${getFormattedDate()}` })
            .setColor(Colors.Blue);
    }
}
