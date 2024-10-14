import {Client as Discord, Guild, Intents, PartialTypes } from "discord.js";
import { version } from "../package.json";

import Logger from "./utils/Logger";
import EventManager from "./events/EventManager";
import CommandManager from "./commands/CommandManager";

import * as config from "../resources/config.json";

export default class Client extends Discord {

    public static instance: Client;
    public readonly eventMgr: EventManager;
    public readonly cmdMgr: CommandManager;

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