import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { linearSearch, message } from "../../utils/Utils";

import Client from "../../Client";
import Command from "../Command";
import Logger from "../../utils/Logger";

import * as mcUtil from "minecraft-server-util";
import * as config from "../../../resources/config.json";

export default class Rcon extends Command {
    public readonly usage = `/${message("cmd-rcon-name")} <${message("cmd-rcon-options-cmd-name")}>`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-rcon-name"))
        .setDescription(message("cmd-rcon-desc"))
        .addStringOption(cmdOption => cmdOption
            .setName(message("cmd-rcon-options-cmd-name"))
            .setDescription(message("cmd-rcon-options-cmd-desc"))
            .setRequired(true)
        )

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        if(!linearSearch(Client.instance.getTeam(), cmd.member?.user.id)) {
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

        const client = new mcUtil.RCON();
        const cmdOption = cmd.options.getString(message("cmd-rcon-options-cmd-name"));
        const options = {
            timeout: 1000 * 5
        };

        (async () => {
            await client.connect("host", config.rcon.port, options)
            await client.login("pass", options)

            const message = await client.execute(cmdOption ?? "")
            Logger.debug(message)

            client.close()
        })
    }
}