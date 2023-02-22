import { GuildMember, Message, EmbedBuilder, ChannelType, Colors } from "discord.js";
import Client from "../../Client";
import Logger from "../../utils/Logger";
import Event, { EventName } from "../Event";
import * as config from "../../../resources/config.json";
import { message } from "../../utils/Utils";

export default class GuildMemberAdd extends Event {
    public name: EventName = "guildMemberAdd";
    public description: string = "";

    public async run(member: GuildMember, msg: Message) : Promise<void> {
        if (member.user.bot) return;

        const id = config.id.channels.general;
        const general = await (await Client.instance.getGuild()).channels.fetch(id);
        if(general?.type !== ChannelType.GuildText) return;
        
        if(!general) {
            Logger.error(`${id} is not a text channel of the Hoku guild`);
            return;
        }
        
        general.send(message("event-guildmemberadd-welcome", [member.user.id ?? ""]))
        general.send({
            embeds: [new EmbedBuilder()
                .setDescription(message("event-guildmemberadd-message"))
                .setColor(Colors.Aqua)
            ],
        })
    }
}