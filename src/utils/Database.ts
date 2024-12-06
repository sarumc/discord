import mariadb from 'npm:mariadb';
import Logger from "./Logger.ts";
import * as config from "../../resources/config.json" with { type: "json" };
import { isServerOnline } from "./Utils.ts";

export default class Database {
    private pool: mariadb.Pool;

    constructor() {
        this.pool = mariadb.createPool({
            host: config.default.ip,
            user: config.default.database.user,
            password: config.default.database.password,
            database: config.default.database.name,
            connectionLimit: 50
        });
    }

    async getConnection() {
        let conn;
        try {
            conn = await this.pool.getConnection();
            Logger.info("Connected to the database!");
            return conn;
        } catch (err) {
            Logger.error("Failed to connect to the database", err);
            throw err;
        }
    }

    async getPlayerLinkInfo(playerId: string) {
        // ToDo : either a queue for handling mutliple connection 
        //        or using this fucking rest-api that is clearly not finished

        let conn;
        try {
            conn = await this.getConnection();
            const query = `
                SELECT 
                    player.id, player.uuid, player.name, player.role,
                    player_link.code, player_link.status, player_link.discord_id, player_link.connected
                FROM 
                    player
                JOIN 
                    player_link ON player.id = player_link.player_id
                WHERE 
                    player.id = ?
            `;
            const rows = await conn.query(query, [playerId]);
            return rows;
        } catch (err) {
            Logger.error("Failed to get player link info", err);
            throw err;
        } finally {
            if (conn) conn.end();
        }
    }
}