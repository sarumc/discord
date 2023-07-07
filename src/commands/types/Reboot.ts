import {linearSearch, message, sendToHorus} from "../../utils/Utils";
import { SlashCommandBuilder } from "@discordjs/builders";

import Command from "../Command";
import Client from "../../Client";
import Logger from "../../utils/Logger";

import * as config from "../../../resources/config.json";
import {CommandInteraction} from "discord.js";

export default class Reboot extends Command {
    public readonly usage = `/${message("cmd-reboot-name")}`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-reboot-name"))
        .setDescription(message("cmd-reboot-desc"))

    public async run(cmd: CommandInteraction) : Promise<void> {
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

        await sendToHorus(message("reboot", [cmd.user.id ?? "Unknown"])).then(() => {
            Logger.warn(message("reboot", [cmd.user.id ?? "Unknown"]));

            cmd.client.destroy();
            process.exit(1);
        })

        await cmd.reply({ content: message("reboot", [cmd.user.id ?? "Unknown"]) })
    }
}