import { Events } from "discord.js";
import Event, { EventName } from "../Event";

import Logger from "../../utils/Logger";

export default class Error extends Event {
    public name: EventName = Events.Error;
    public description: string = "";

    public async run(err: any) : Promise<void> {
        Logger.info(`Client error : ${err}`);
    }
}