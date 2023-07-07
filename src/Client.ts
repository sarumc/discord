import {Client as Discord, Guild, Intents, PartialTypes } from "discord.js";
import { version } from "../package.json";

import Logger from "./utils/Logger";
import EventManager from "./events/EventManager";
import CommandManager from "./commands/CommandManager";

import * as config from "../resources/config.json";
import { TicketManager } from "discord-tickets";

import { AntiRaidManager } from "discord-antiraid";

export default class Client extends Discord {

    public static instance: Client;
    public readonly eventMgr: EventManager;
    public readonly cmdMgr: CommandManager;
    public readonly ticketMgr: TicketManager;
    public readonly raidMgr: AntiRaidManager;

    constructor(token: string) {
        super({
            intents: [
                Intents.FLAGS.GUILDS, Intents.FLAGS.GUILD_MESSAGES, Intents.FLAGS.MESSAGE_CONTENT,
                Intents.FLAGS.GUILD_INTEGRATIONS, Intents.FLAGS.GUILD_MEMBERS,
                Intents.FLAGS.GUILD_MESSAGE_REACTIONS, Intents.FLAGS.GUILD_VOICE_STATES,
                Intents.FLAGS.GUILD_BANS
            ],

            partials: ["MESSAGE", "CHANNEL", "REACTION"]
        });

        Logger.info(`Starting ${this.user?.username == null ? "program" : this.user?.username} - current version: ${version}`);
        Client.instance = this;
        this.login(token);

        this.eventMgr = new EventManager();
        this.cmdMgr = new CommandManager();

        this.raidMgr = new AntiRaidManager(this, {
           enabled: false, // Because it causes crashes sometimes
           events: [
               "channelCreate",
               "channelDelete",
               "roleCreate",
               "roleDelete",
               "guildBanAdd",
               "guildBanRemove",
               "guildMemberRemove",
               "threadCreate",
               "threadDelete",
           ],

            exemptedRoles: [],
            exemptedUsers: Client.instance.getTeam(),
            rateLimit: 2,
            time: 30000,
            sanction: "ban",
            reason: "Anti-raid manager"
        });

        this.ticketMgr = new TicketManager(this, {
            enabled: true,
            parentId: config.discord.categories.tickets,
            staffRole: config.discord.roles.staff,
            closeParentId: config.discord.categories.tickets,
            channelTopic: true,
            storage: './resources/tickets.json',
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