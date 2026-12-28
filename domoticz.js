
/*
 * MMM-domoticz
 *
 * Copyright (C) 2026 [Your Name]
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

Module.register("domoticz", {

    defaults: {
        units: config.units,
        updateInterval: 5000,
        animationSpeed: 1000,
        timeFormat: config.timeFormat,
        lang: config.language,

        initialLoadDelay: 0,
        retryDelay: 2500,

        apiBase: "http://127.0.0.1",
        apiPort: "8080",

        sensors: [
            {
                idx: "1",
                symbolon: "fa fa-user",
                symboloff: "fa fa-user-o",
                hiddenon: false,
                hiddenoff: false,
                customTitle: ""
            }
        ]
    },

    start: function () {

        Log.info("Starting module: " + this.name);

        moment.locale(config.language);

        this.loaded = false;
        this.error = false;

        this.sensors = this.config.sensors.map(sensor => ({
            idx: String(sensor.idx),
            symbolon: sensor.symbolon || "",
            symboloff: sensor.symboloff || "",
            hiddenon: sensor.hiddenon || false,
            hiddenoff: sensor.hiddenoff || false,
            customTitle: sensor.customTitle || "",
            sname: "",
            status: "",
            type: ""
        }));

        // Send configuration to Node helper
        this.sendSocketNotification(
            "DOMOTICZ_CONFIG",
            this.config
        );
    },

    getStyles: function () {
        return ["font-awesome.css"];
    },

    getScripts: function () {
        return ["moment.js"];
    },

    socketNotificationReceived: function (notification, payload) {

        if (notification === "DOMOTICZ_DATA") {

            if (payload && Array.isArray(payload.devices)) {

                payload.devices.forEach(device => {

                    const sensor = this.sensors.find(item =>
                        item.idx === String(device.idx)
                    );

                    if (sensor) {
                        sensor.sname = device.name;
                        sensor.status = device.data;
                        sensor.type = device.type;
                    }
                });

                this.loaded = true;
                this.error = false;

                this.updateDom(this.config.animationSpeed);

                if (payload.errors && payload.errors.length > 0) {
                    console.warn(
                        "Domoticz: Some devices could not be updated:",
                        payload.errors
                    );
                }
            }
        }

        if (notification === "DOMOTICZ_ERROR") {

            console.error(
                "Domoticz: " + payload.message
            );

            this.error = true;
            this.loaded = true;

            this.updateDom(this.config.animationSpeed);
        }
    },

    getDom: function () {

        const wrapper = document.createElement("div");

        if (!this.loaded) {

            wrapper.innerHTML = "Loading...";
            wrapper.className = "dimmed light small";

            return wrapper;
        }

        if (this.error && !this.sensors.some(sensor => sensor.sname)) {

            wrapper.innerHTML = "Domoticz unavailable";
            wrapper.className = "dimmed light small";

            return wrapper;
        }

        const tableWrap = document.createElement("table");
        tableWrap.className = "small";

        this.sensors.forEach(sensor => {

            const isOn = sensor.status === "On";
            const isOff = sensor.status === "Off";

            if (isOn && sensor.hiddenon) return;
            if (isOff && sensor.hiddenoff) return;

            const row = document.createElement("tr");
            row.className = "normal";

            // Icon
            const symbolTD = document.createElement("td");
            symbolTD.className = "symbol";

            const symbol = document.createElement("i");

            symbol.className = isOn
                ? sensor.symbolon
                : sensor.symboloff;

            symbolTD.appendChild(symbol);
            row.appendChild(symbolTD);

            // Title: custom config title takes priority
            const titleTD = document.createElement("td");

            titleTD.className = isOff
                ? "title light"
                : "title bright";

            titleTD.textContent =
                sensor.customTitle ||
                sensor.sname ||
                "Waiting for device...";

            row.appendChild(titleTD);

            // Value
            const statusTD = document.createElement("td");

            statusTD.className = "time light";

            statusTD.textContent =
                sensor.status || "No data";

            row.appendChild(statusTD);

            tableWrap.appendChild(row);
        });

        wrapper.appendChild(tableWrap);

        return wrapper;
    }

});
