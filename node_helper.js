/*
 * MMM-domoticz
 *
 * Copyright (C) 2026 Peter Fröberg
 *
 * Based on the original MMM-domoticz module by:
 * Mathias Arvidsson
 * https://github.com/M-Arvidsson/MMM-domoticz
 *
 * Modifications and extensions:
 * - Added Node.js-based Domoticz API communication.
 * - Added node_helper.js.
 * - Improved compatibility with Domoticz 2026.4.
 * - Added improved error handling and device processing.
 *
 * Original project licensed under GNU GPL-3.0.
 * This modified version is also distributed under GNU GPL-3.0.
 *
 * https://www.gnu.org/licenses/gpl-3.0.html
 */
 
const NodeHelper = require("node_helper");
const http = require("node:http");
const https = require("node:https");

module.exports = NodeHelper.create({

    start: function () {
        console.log("Domoticz: Node helper started");

        this.config = null;
        this.updateTimer = null;
        this.requestsInProgress = false;
    },

    socketNotificationReceived: function (notification, payload) {

        if (notification === "DOMOTICZ_CONFIG") {

            this.config = payload;

            console.log("Domoticz: Configuration received");

            // Stop any previous polling timer
            if (this.updateTimer) {
                clearInterval(this.updateTimer);
            }

            // Initial update immediately
            this.updateDomo();

            // Start regular polling
            var interval = Number(this.config.updateInterval) || 5000;

            this.updateTimer = setInterval(() => {
                this.updateDomo();
            }, interval);
        }
    },

    updateDomo: async function () {

        if (!this.config || this.requestsInProgress) {
            return;
        }

        this.requestsInProgress = true;

        try {

            console.log("Domoticz: Requesting device data");

            const results = await Promise.all(
                this.config.sensors.map(sensor => this.getDevice(sensor))
            );

            const devices = results.filter(result => result.device);

            const errors = results
                .filter(result => result.error)
                .map(result => result.error);

            this.sendSocketNotification("DOMOTICZ_DATA", {
                devices: devices.map(result => result.device),
                errors: errors
            });

            console.log(
                "Domoticz: Received " +
                devices.length + " of " +
                this.config.sensors.length + " devices"
            );

        } catch (error) {

            console.error("Domoticz: Update failed:", error.message);

            this.sendSocketNotification("DOMOTICZ_ERROR", {
                message: error.message
            });

        } finally {
            this.requestsInProgress = false;
        }
    },

    getDevice: function (sensor) {

        return new Promise((resolve) => {

            try {

                const base = new URL(this.config.apiBase);

                base.port = String(this.config.apiPort);
                base.pathname = "/json.htm";
                base.search = "";

                base.searchParams.set("type", "command");
                base.searchParams.set("param", "getdevices");
                base.searchParams.set("rid", String(sensor.idx));

                const protocol = base.protocol === "https:"
                    ? https
                    : http;

                console.log(
                    "Domoticz: Fetching IDX " +
                    sensor.idx + " from " + base.href
                );

                const request = protocol.get(base, response => {

                    let body = "";

                    response.setEncoding("utf8");

                    response.on("data", chunk => {
                        body += chunk;
                    });

                    response.on("end", () => {

                        if (response.statusCode !== 200) {

                            resolve({
                                error: "IDX " + sensor.idx +
                                    ": HTTP " + response.statusCode
                            });

                            return;
                        }

                        try {

                            const data = JSON.parse(body);

                            if (
                                data.status !== "OK" ||
                                !Array.isArray(data.result) ||
                                data.result.length === 0
                            ) {

                                resolve({
                                    error: "IDX " + sensor.idx +
                                        ": Invalid or empty Domoticz response"
                                });

                                return;
                            }

                            const device = data.result.find(item =>
                                String(item.idx) === String(sensor.idx)
                            );

                            if (!device) {

                                resolve({
                                    error: "IDX " + sensor.idx +
                                        ": Device not found"
                                });

                                return;
                            }

                            resolve({
                                device: {
                                    idx: String(device.idx),
                                    name: device.Name || "Unknown device",
                                    data: device.Data !== undefined
                                        ? String(device.Data)
                                        : "",
                                    type: device.Type || ""
                                }
                            });

                        } catch (error) {

                            resolve({
                                error: "IDX " + sensor.idx +
                                    ": JSON error: " + error.message
                            });
                        }
                    });
                });

                request.setTimeout(10000, () => {
                    request.destroy(
                        new Error("Request timed out")
                    );
                });

                request.on("error", error => {

                    resolve({
                        error: "IDX " + sensor.idx +
                            ": " + error.message
                    });
                });

            } catch (error) {

                resolve({
                    error: "IDX " + sensor.idx +
                        ": " + error.message
                });
            }
        });
    },

    stop: function () {

        if (this.updateTimer) {
            clearInterval(this.updateTimer);
        }

        console.log("Domoticz: Node helper stopped");
    }

});
