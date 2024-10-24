// deno-lint-ignore-file no-explicit-any
import chalk from "chalk"
import moment from "moment"

import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));


export default {
    timestamp: function(thread: string) {
        return `[${moment().format('HH:mm:ss')}] [${thread} Thread]`;
    },

    
    info: function (content: string | any, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        }

        console.log(`${this.timestamp(thread)} ${chalk.green('[INFO]')} : ${content}`);
    },

    error: function (content: string | any, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        }

        console.log(`${this.timestamp(thread)} ${chalk.red('[ERROR]')} : ${content}`);
    },

    warn: function (content: string | any, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        }

        console.log(`${this.timestamp(thread)} ${chalk.redBright('[WARNING]')} : ${content}`);
    },

    debug: function (content: string | any, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        }

        console.log(`${this.timestamp(thread)} ${chalk.yellow('[DEBUG]')} : ${content}`);
    }
}
