import { Client as Discord, GatewayIntentBits, Guild, Partials} from "discord.js";
import { version } from "../package.json";

import Logger from "./utils/Logger";
import EventManager from "./events/EventManager";
import CommandManager from "./commands/CommandManager";

import * as config from "../resources/config.json";
import { TicketManager } from "discord-tickets";

export default class Client extends Discord {

    public static instance: Client;
    public readonly eventMgr: EventManager;
    public readonly cmdMgr: CommandManager;
    public readonly ticketMgr: TicketManager;

    constructor(token: string) {
        super({
            intents: [
                GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildIntegrations, GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessageReactions, GatewayIntentBits.GuildVoiceStates,
                // GatewayIntentBits.GuildBans
            ],
            partials: [Partials.Message, Partials.Channel, Partials.Reaction]
        });

        Logger.info(`Starting ${this.user?.username == null ? "program" : this.user?.username} - current version: ${version}`);
        Client.instance = this;
        this.login(token); 

        this.eventMgr = new EventManager();
        this.cmdMgr = new CommandManager();
        this.ticketMgr = new TicketManager(this, {
            enabled: true,
            parentId: config.discord.categories.tickets,
            staffRole: config.discord.roles.staff,
            closeParentId: config.discord.categories.tickets,
            channelTopic: true,
            storage: '../resources/tickets.json',
            ticketCache: true,
        });
    }

    public async getCommunityGuild() : Promise<Guild> {
        return await this.guilds.fetch(config.discord.community_guild);
    }

    public async getStaffGuild() : Promise<Guild> {
        return await this.guilds.fetch(config.discord.staff_guild);
    }

    public  getGuilds() : Promise<Guild>[] {
        return [this.getCommunityGuild(), this.getStaffGuild()];
    }

    public getTeam() : string[] {
        return config.discord.team;
    }
}