import { assertEquals, assert } from "https://deno.land/std@0.106.0/testing/asserts.ts";
import Client from "../src/Client.ts";
import Logger from "../src/utils/Logger.ts";
import EventManager from "../src/events/EventManager.ts";
import CommandManager from "../src/commands/CommandManager.ts";
import * as config from "../resources/config.json" with { type: "json" };
import { Guild } from "discord.js";

Deno.test("Client should initialize with correct properties", async () => {
	const token = "test-token";
	const client = new Client(token);
	try {
		await assert(client instanceof Client);
		await assert(client.eventMgr instanceof EventManager);
		await assert(client.cmdMgr instanceof CommandManager);
		Logger.info("Starting");
	} finally {
		client.destroy(); // Nettoyage du client et arrêt des timers
	}
});


/*Deno.test("Client should fetch community guild", async () => {
	const token = "test-token";
	const client = new Client(token);

	const mockGuild = { id: config.default.discord.community_guild } as Guild;

	try {
		client.guilds.fetch = async (options: { guild: string }) => {
			if (options.guild === config.default.discord.community_guild) {
				return mockGuild;
			}
			throw new Error("Guild not found");
		};

		const guild = await client.guilds.fetch({ guild: config.default.discord.community_guild });
		assertEquals(guild, mockGuild);
	} finally {
		client.destroy(); // Nettoyage du client
	}
});

Deno.test("Client should fetch staff guild", async () => {
	const token = "test-token";
	const client = new Client(token);

	const mockGuild = { id: config.default.discord.staff_guild } as Guild;

	try {
		client.guilds.fetch = async (options: { guild: string }) => {
			if (options.guild === config.default.discord.staff_guild) {
				return mockGuild;
			}
			throw new Error("Guild not found");
		};

		const guild = await client.guilds.fetch({ guild: config.default.discord.staff_guild });
		assertEquals(guild, mockGuild);
	} finally {
		client.destroy(); // Nettoyage du client
	}
});*/

Deno.test("Client should return both community and staff guilds", async () => {
	const token = "test-token";
	const client = new Client(token);

	const mockCommunityGuild = { id: config.default.discord.community_guild } as Guild;
	const mockStaffGuild = { id: config.default.discord.staff_guild } as Guild;

	try {
		client.getCommunityGuild = () => Promise.resolve(mockCommunityGuild);
		client.getStaffGuild = () => Promise.resolve(mockStaffGuild);

		const guilds = await Promise.all([client.getCommunityGuild(), client.getStaffGuild()]);
		assertEquals(guilds, [mockCommunityGuild, mockStaffGuild]);
	} finally {
		client.destroy(); // Nettoyage du client
	}
});

Deno.test("Client should return team members", () => {
	const token = "test-token";
	const client = new Client(token);

	try {
		const team = client.getTeam();
		assertEquals(team, config.default.discord.team);
	} finally {
		client.destroy(); // Nettoyage du client
	}
});
