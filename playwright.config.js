// @ts-check
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
	testDir: "./tests",
	timeout: 60_000,
	retries: 1,

	reporter: [
		["list"],
		["html", { outputFolder: "playwright-report", open: "never" }],
	],

	use: {
		baseURL: "http://localhost:5000",
		headless: true,
		viewport: { width: 1400, height: 900 },
		screenshot: "on", // capture screenshot after every test
		video: "retain-on-failure", // keep video only when a test fails
		trace: "retain-on-failure", // keep trace only when a test fails
		locale: "es-CR",
	},

	projects: [
		{
			name: "Desktop Chrome",
			use: { ...devices["Desktop Chrome"] },
		},
		{
			name: "Mobile Chrome",
			use: { ...devices["Pixel 5"] },
		},
	],
});

