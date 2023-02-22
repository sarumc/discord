import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { linearSearch, message } from "../../utils/Utils";
import * as mcUtil from "minecraft-server-util";
import Client from "../../Client";
import Command from "../Command";
import Logger from "../../utils/Logger";

export default class Rcon extends Command {

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-rcon-name"))
        .setDescription(message("cmd-rcon-desc")
    )

    public async run(cmd: ChatInputCommandInteraction) : Promise<void> {
        if(!linearSearch(Client.instance.getTeam(), cmd.member?.user.id)) {
            cmd.reply({
                content: message("missing-permissions"),
                ephemeral: true
            })

            return;
        }

        const client = new mcUtil.RCON();
        const options = {
            timeout: 1000 * 5
        };

        (async () => {
            await client.connect("host", 6666, options)
            await client.login("pass", options)

            const message = await client.execute("help")
            Logger.debug(message)

            client.close()
        })
    }
}