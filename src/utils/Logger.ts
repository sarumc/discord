import chalk from 'npm:chalk';
import moment from 'npm:moment';

import * as path from 'node:path';
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));


export default {
    timestamp: function(thread: string) {
        return `[${moment().format('HH:mm:ss')}] [${thread} Thread]`;
    },
    
    info: function (content: string | undefined, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        }

        console.log(`${this.timestamp(thread)} ${chalk.green('[INFO]')} : ${content}`);
    },

    error: function (content: string | undefined, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        }

        console.log(`${this.timestamp(thread)} ${chalk.red('[ERROR]')} : ${content}`);
    },

    warn: function (content: string | undefined, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        }

        console.log(`${this.timestamp(thread)} ${chalk.redBright('[WARNING]')} : ${content}`);
    },

    debug: function (content: string | undefined, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        }

        console.log(`${this.timestamp(thread)} ${chalk.yellow('[DEBUG]')} : ${content}`);
    }
}
