import {GuildMember, ChannelType} from "discord.js";
import { message } from "../../utils/Utils.ts";
import Event, { EventName } from "../Event.ts";

import Client from "../../Client.ts";
import Logger from "../../utils/Logger.ts";

import * as config from "../../../resources/config.json" with { type: "json" };
const conf = config.default;

export default class GuildMemberAdd extends Event {
    public name: EventName = "guildMemberAdd";
    public description: string = "";

    public async run(member: GuildMember) : Promise<void> {
        if (member.user.bot) return;

        if(member.guild.id !== conf.discord.community_guild) return;
        
        const id = conf.discord.channels.cm_general;
        const general = await (await Client.instance.getCommunityGuild()).channels.fetch(id);
        if(general?.type !== ChannelType.GuildText) return;
        
        if(!general) {
            Logger.error(`${id} is not a text channel of the Hoku guild`);
            return;
        }

        await member.send(message("welcome-image"));
        await member.send(
            "Welcome to Hoku's Discord !\n\n" +
            "You can now synchronize your Discord account with your Minecraft account, allowing you to do the following things :\n\n" +

            "- Match the language of your in-game settings to the language in which the bot addresses you.\n" +
            "- Vote for the server from the discord.\n" +
            "- Meet one of the conditions for applying to special events organized by the server and/or applying as a staff member.\n" +
            "- Claim your daily rewards without logging in.\n" +
            "- Buy a rank with a reduced lead time.\n" +
            "- Get an in-game rank by boosting the discord server\n\n" +

            "To synchronize your accounts, simply follow the steps below : \n\n" +

            "- Connect to our server, if you don't have the ip you will find it using the `ip` command\n" +
            "- Once you're connected, run the command `/discord`. You will receive a PIN code in the chat.\n" +
            "- Now, on discord, type the following command --> `/link <your_code>`\n\n" +

            "You can see these procedures more in details at https://playhoku.fr/discord\n" +
            "Thank you and welcome to our Discord community !"
        );

        /*await general.send(message("event-guildmemberadd-welcome", [member.user.id ?? ""]))
        await general.send({ embeds: [
            new MessageEmbed()
                .setDescription(message("event-guildmemberadd-message"))
                .setColor("BLUE")
            ],
        })*/
    }
}