import Event, { EventName } from "../Event";

import Logger from "../../utils/Logger";

export default class Warn extends Event {
    public name: EventName = "warn";
    public description: string = "";

    public async run(warn: any) : Promise<void> {
        Logger.info(`Client warning -> ${warn}`);
    }
}