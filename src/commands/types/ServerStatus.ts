import { ChatInputCommandInteraction, Colors, SlashCommandBuilder } from "discord.js";
import { linearSearch, message } from "../../utils/Utils";
import * as mcUtil from "minecraft-server-util";
import Client from "../../Client";
import Command from "../Command";
import Logger from "../../utils/Logger";
import { EmbedBuilder } from "@discordjs/builders";

export default class ServerStatus extends Command {

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-serverstatus-name"))
        .setDescription(message("cmd-serverstatus-desc")
    )

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        if(!linearSearch(Client.instance.getTeam(), cmd.member?.user.id)) {
            cmd.reply({
                content: message("missing-permissions"),
                ephemeral: true
            })

            return;
        }

        const options = {
            enableSRV: true // SRV record lookup
        };

        mcUtil.statusBedrock("host", 19132, options).then((result) => {
            cmd.reply({
                embeds: [
                    new EmbedBuilder()
                        .setTitle("**Server status**")
                        .setDescription("Players online : " + result.players.online)
                        .setColor(Colors.Aqua)
                ]
            })

        }).catch((error) => console.log(error))
    }
}