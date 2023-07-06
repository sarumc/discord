import { Events } from "discord.js";
import Event, { EventName } from "../Event";

import Logger from "../../utils/Logger";

export default class Warn extends Event {
    public name: EventName = Events.Warn;
    public description: string = "";

    public async run(warn: any) : Promise<void> {
        Logger.info(`Client warning : ${warn}`);
    }
}