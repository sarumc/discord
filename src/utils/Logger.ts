import chalk from "chalk"
import moment from "moment"

export default {
    timestamp: function(thread = "Discord") {
        return `[${moment().format('HH:mm:ss')}] [${thread} Thread]`;
    },

    info: function (content: string, thread = "Discord") {
        content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        console.log(`${this.timestamp(thread)} ${chalk.green('[INFO]')} : ${content}`);
    },

    error: function (content: string, thread = "Discord") {
        content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        console.log(`${this.timestamp(thread)} ${chalk.red('[ERROR]')} : ${content}`);
    },

    warn: function (content: string, thread = "Discord") {
        content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        console.log(`${this.timestamp(thread)} ${chalk.redBright('[WARNING]')} : ${content}`);
    },

    debug: function (content: string, thread = "Discord") {
        content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
        console.log(`${this.timestamp(thread)} ${chalk.yellow('[DEBUG]')} : ${content}`);
    }
}