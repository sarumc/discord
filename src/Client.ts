import {Client as Discord, Guild, Partials, GatewayIntentBits } from "discord.js";

import Logger from "./utils/Logger.ts";
import EventManager from "./events/EventManager.ts";
import CommandManager from "./commands/CommandManager.ts";

import * as config from "../resources/config.json" with { type: "json" };

export default class Client extends Discord {

    public static instance: Client;
    public readonly rcon_pass: string;
    public readonly eventMgr: EventManager;
    public readonly cmdMgr: CommandManager;

    constructor(token: string, rcon_pass: string) {
        super({
            intents: [
                GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildIntegrations, GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessageReactions, GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildModeration
            ],

            partials: [Partials.Message, Partials.Channel, Partials.Reaction]
        });

        Logger.info(`Starting ${this.user?.username == null ? "program" : this.user?.username} - current version: alpha`);
        Client.instance = this;
		this.rcon_pass = rcon_pass;

        this.login(token).then(r => Logger.debug(r));

        this.eventMgr = new EventManager();
        this.cmdMgr = new CommandManager();
    }

    public async getCommunityGuild() : Promise<Guild> {
        return await this.guilds.fetch(config.default.discord.community_guild);
    }

    public async getStaffGuild() : Promise<Guild> {
        return await this.guilds.fetch(config.default.discord.staff_guild);
    }

    public getGuilds() : Promise<Guild>[] {
        return [this.getCommunityGuild(), this.getStaffGuild()];
    }

    public getTeam() : string[] {
        return config.default.discord.team;
    }
}