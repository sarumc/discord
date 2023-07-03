import { ChannelType, ChatInputCommandInteraction, Guild, GuildMember } from "discord.js";
import { linearSearch, message } from "../../utils/Utils";
import { SlashCommandBuilder } from "@discordjs/builders";

import Command from "../Command";
import Client from "../../Client";
import Logger from "../../utils/Logger";
import StringBuilder from "../../utils/StringBuilder";

import * as config from "../../../resources/config.json";

export default class Clean extends Command {
    public readonly usage = `/${message("cmd-clean-name")} [${message("cmd-clean-options-user-name")}] [${message("cmd-clean-options-count-name")}]`;

    public readonly slashCommand = new SlashCommandBuilder()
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

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        if(cmd.member instanceof GuildMember) {
            if(!linearSearch(Client.instance.getTeam(), cmd.member?.user.id) || !cmd.member.roles.cache.has(config.discord.roles.mods)) {
                await cmd.reply({
                    content: message("missing-permissions"),
                    ephemeral: true
                })
    
                return;
            }

            try {
                if(cmd.channel?.type == ChannelType.GuildText) {
                    const user = cmd.options.getUser(message("cmd-clean-options-user-name"))
                    const number = cmd.options.getNumber(message("cmd-clean-options-count-name")) ?? 10;
                    const builder = new StringBuilder(); 
                    const channel = cmd.channel;
    
                    builder.append(message("bulk-delete", [cmd.user.id ?? "Someone", number ?? "xx", channel.id ?? "(unknown channel)"]));
                    
                    if(user == null) {
                        if(!linearSearch(Client.instance.getTeam(), cmd.member?.user.id)) {
                            await cmd.reply({
                                content: message("cant-bulk-channel"),
                                ephemeral: true
                            })
                
                            return;
                        } else {
                            await channel.bulkDelete(number);
                        }
                        
                    } else {
                        if
                        (
                            !linearSearch(Client.instance.getTeam(), cmd.member?.user.id) ||
                            !cmd.member.roles.cache.has(config.discord.roles.mods)
                        ) {
                            await cmd.reply({
                                content: message("missing-permissions"),
                                ephemeral: true
                            })
                
                            return;
                        } else {
                            const userMessages = (await channel.messages.fetch({ limit: number })).filter((m) => m.author.id === user.id);
                            await channel.bulkDelete(userMessages);
                            builder.append(`sent by <@${user.id}>`);
                        }
                    }
    
                    Logger.debug(builder.toString());
                    cmd.reply({content: builder.toString(), ephemeral: true})
                } else {
                    await cmd.reply({ content: message("need-text-channel"), ephemeral: true });
                    return;
                }
            } catch (ex) {
                Logger.error(message("error-bulk-delete", [String(ex) ?? "Unknown"]))
                cmd.reply({ content: message("error-bulk-delete", [String(ex) ?? "Unknown"]), ephemeral: true })
            }
        }
    }
}