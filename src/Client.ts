import { Client as Discord, GatewayIntentBits, Guild, Partials} from "discord.js";
import Logger from "./utils/Logger";

import { version } from "../package.json";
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
                GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildIntegrations, GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessageReactions, GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildBans
            ],
            partials: [Partials.Message, Partials.Channel, Partials.Reaction]
        });

        Logger.info(`Starting ${this.user?.username == null ? "program" : this.user?.username} - current version: ${version}.`);
        Client.instance = this;
        this.login(token); 

        this.eventMgr = new EventManager();
        this.cmdMgr = new CommandManager();
    }

    public async getGuild() : Promise<Guild> {
        return await this.guilds.fetch(config.id.guild);
    }

    public getTeam() : string[] {
        return config.id.team;
    }
}