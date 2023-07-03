import { ChannelType, ChatInputCommandInteraction, Colors, GuildMember } from "discord.js";
import { getFormattedDate,  getMinecraftUsername, linearSearch, message } from "../../utils/Utils";
import { EmbedBuilder, SlashCommandBuilder } from "@discordjs/builders";

import Command from "../Command";

import * as mcUtil from "minecraft-server-util";
import * as config from "../../../resources/config.json";

import Logger from "../../utils/Logger";
import Client from "../../Client";

export default class Ban extends Command {
    public readonly usage = `/${message("cmd-ban-name")} <${message("cmd-ban-options-user-name")}> [${message("cmd-ban-options-reason-name")}] [${message("cmd-ban-options-ing-name")}]`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-ban-name"))
        .setDescription(message("cmd-ban-desc"))

        .addUserOption(userOption => userOption
            .setName(message("cmd-ban-options-user-name"))
            .setDescription(message("cmd-ban-options-user-desc"))
            .setRequired(true)
        )

        .addStringOption(reasonOption => reasonOption
            .setName(message("cmd-ban-options-reason-name"))
            .setDescription(message("cmd-ban-options-reason-desc"))
            .setRequired(false)
        )

        .addBooleanOption(ingOption => ingOption
            .setName(message("cmd-ban-options-ing-name"))
            .setDescription(message("cmd-ban-options-ing-desc"))
            .setRequired(false)
        )

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        if(cmd.member instanceof GuildMember) {
            if
            (
                !cmd.member.roles.cache.has(config.discord.roles.owner) || 
                !cmd.member.roles.cache.has(config.discord.roles.admin) || 
                !cmd.member.roles.cache.has(config.discord.roles.mods)
            ) {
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

            const user = cmd.options.getUser(message("cmd-ban-options-user-name"));
            const reason = cmd.options.getString(message("cmd-ban-options-reason-name")) ?? "No reason provided";
            const ing = cmd.options.getBoolean(message("cmd-ban-options-ing-name")) ?? false;

            if(user !== null && user instanceof GuildMember) {
                if(!user.roles.cache.has(config.discord.roles.staff) || !user.roles.cache.has(config.discord.roles.team)) {
                    if(user.id !== cmd.member.id) {
                        if(!ing) {
                            const id = config.discord.channels.horus;
                            const horus = await (await Client.instance.getStaffGuild()).channels.fetch(id);
                            if(horus?.type !== ChannelType.GuildText) return;
            
                            if(!horus) {
                                Logger.error(`${id} is not a text channel of the Hoku guild`);
                                return;
                            }
            
                            horus.send({ embeds: [
                                new EmbedBuilder()
                                    .setTitle(message("ban-message", [user.id ?? "unknown"]))
                                    .addFields(
                                        { name: `Reason`, value: `${reason ?? "No reason provided"}`}, 
                                        { name: "Mods", value: `<@${cmd.member.id}>` },
                                        { name: "Platform", value: "Discord" }
                                    )
                                    .setFooter({ text: `ID : ${user.id} ・ ${getFormattedDate()}` })
                                    .setColor(Colors.Blue)
                                ],
                            });
        
                            user.send({ embeds: [
                                new EmbedBuilder()
                                    .setTitle(message("player-ban-message"))
                                    .setImage(user.avatarURL())
                                    .addFields(
                                        { name: `Reason`, value: `${reason ?? "No reason provided"}`}, 
                                        { name: "Mods", value: `<@${cmd.member.id}>` },
                                        { name: "Platform", value: "Discord" }
                                    )
                                    .setFooter({ text: `ID : ${user.id} ・ ${getFormattedDate()}` })
                                    .setColor(Colors.Blue)
                                ],
                            });
            
                            cmd.reply({ content: message("ban-message", [user.id ?? "unknown"]), ephemeral: true });
    
                            cmd.guild?.members.fetch(user.id).then((member) => {
                                member.ban({ reason: reason }).catch((err) => Logger.error(err));
                            });
                        } else {
                            const client = new mcUtil.RCON();
                            const options = {
                                timeout: 1000 * 5
                            };
        
                            (async () => {
                                await client.connect("host", config.rcon.port, options)
                                await client.login("pass", options)
                    
                                const message = await client.execute(`/ban ${getMinecraftUsername(user)} ${reason}` ?? "")
                                Logger.debug(message)
                    
                                client.close()
                            });
                        }
                    } else {
                        await cmd.reply({
                            content: message("self-sanctions"), ephemeral: true
                        })
                    }
                } else {
                    await cmd.reply({
                        content: message("staff-sanctions"), ephemeral: true
                    })
                }
            }
        }
    }
}