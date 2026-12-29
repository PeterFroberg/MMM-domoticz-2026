# MMM-domoticz

A Domoticz module for [MagicMirror²](https://magicmirror.builders/).

This is an updated and extended version of the original MMM-domoticz module by [Mathias Arvidsson](https://github.com/M-Arvidsson/MMM-domoticz).

![MMM-domoticz](https://github.com/PeterFroberg/MMM-domoticz-2026/blob/main/mmm-domoticz.png)

*Screenshot from the original MMM-domoticz project by
[Mathias Arvidsson](https://github.com/M-Arvidsson/MMM-domoticz).
The appearance remains unchanged in this updated version.*

The updated version introduces Node.js-based communication with the Domoticz API through `node_helper.js`, improving compatibility with newer Domoticz versions, including **Domoticz 2026.4**.



## Features

- Displays information from Domoticz devices on your MagicMirror.
- Supports multiple Domoticz devices and sensor types.
- Compatible with temperature and humidity sensors, switches, lights, motion sensors and other devices.
- Uses Node.js for Domoticz API communication to avoid browser CORS restrictions.
- Configurable Font Awesome icons for device states.
- Hide devices depending on their On/Off state.
- Custom device titles.
- Automatically uses the Domoticz device name when no custom title is configured.
- Configurable update interval.
- Handles communication errors and request timeouts.

## Requirements

- [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror)
- A working [Domoticz](https://www.domoticz.com/) installation.
- Network access between MagicMirror and Domoticz.
- Node.js (included as part of the MagicMirror installation).

## Installation

1. Open a terminal on your Raspberry Pi or other MagicMirror installation.

2. Navigate to the MagicMirror modules directory:

   ```bash
   cd ~/MagicMirror/modules
   ```

3. Clone this repository into a folder named `domoticz`:

   ```bash
   git clone https://github.com/PeterFroberg/MMM-domoticz-2026.git domoticz
   ```

   Replace `YOUR-USERNAME` with the GitHub username hosting this repository.

4. Make sure the following files are present:

   ```text
   MagicMirror/
   └── modules/
       └── domoticz/
           ├── domoticz.js
           ├── node_helper.js
           ├── README.md
           └── LICENSE
   ```

5. Check the JavaScript files for syntax errors:

   ```bash
   cd ~/MagicMirror/modules/domoticz

   node --check domoticz.js
   node --check node_helper.js
   ```

6. Add the module to your MagicMirror configuration as described below.

7. Restart MagicMirror:

   ```bash
   pm2 restart mm
   ```

   If your MagicMirror process uses a different PM2 name, replace `mm` with your process name.

## Update

If you installed MMM-domoticz by cloning this GitHub repository, you can update it using Git.

1. Open a terminal on your MagicMirror device.
2. Navigate to the module directory:

   ```bash
   cd ~/MagicMirror/modules/domoticz
   ```

3. Pull the latest version:

   ```bash
   git pull
   ```

4. Restart MagicMirror:

   ```bash
   pm2 restart mm
   ```

Your MagicMirror configuration is stored separately in `config/config.js` and will not be overwritten by this update.

**Note:** If you have made local modifications to the module files, save them before updating. Git may require you to resolve conflicts.

## Configuration

Open your MagicMirror `config.js` file:

```bash
nano ~/MagicMirror/config/config.js
```

Add the following module configuration to the `modules` array and adjust it to match your Domoticz installation and devices.

```javascript
{
    module: 'domoticz',
    header: 'Domoticz',
    position: 'bottom_left',

    config: {
        apiBase: "http://192.168.15.25",
        apiPort: "8080",

        updateInterval: 5000,

        sensors: [

            {
                idx: "306",
                symbolon: "fa fa-thermometer-half",
                symboloff: "fa fa-thermometer-half",
                customTitle: "Kitchen temperature/humidity"
            },

            {
                idx: "51",
                symbolon: "fa fa-thermometer-half",
                symboloff: "fa fa-thermometer-half",
                customTitle: "Upstairs temperature/humidity"
            },

            {
                idx: "14310",
                symbolon: "fa fa-thermometer-half",
                symboloff: "fa fa-thermometer-half",
                customTitle: "Outdoor temperature/humidity"
            },

            {
                idx: "16793",
                symbolon: "fa fa-twitch",
                symboloff: "fa fa-twitch",
                customTitle: "Streamer streaming"
            }

        ]
    }
},
```

### Configuration options

#### General settings

| Option           | Description                             | Default            |
| ---------------- | --------------------------------------- | ------------------ |
| `apiBase`        | Domoticz server URL, including protocol | `http://127.0.0.1` |
| `apiPort`        | Domoticz HTTP/HTTPS port                | `8080`             |
| `updateInterval` | Time between updates in milliseconds    | `5000`             |
| `animationSpeed` | MagicMirror update animation duration   | `1000`             |

**Important:** `apiBase` must point to the Domoticz server, not necessarily the Raspberry Pi running MagicMirror.

#### Device settings

Each device is configured individually in the `sensors` array.

| Option        | Description                                                         |
| ------------- | ------------------------------------------------------------------- |
| `idx`         | Domoticz device IDX.                                                |
| `symbolon`    | Font Awesome icon used when the device is On.                       |
| `symboloff`   | Font Awesome icon used when the device is Off or has another value. |
| `hiddenon`    | Set to `true` to hide the device when its status is On.             |
| `hiddenoff`   | Set to `true` to hide the device when its status is Off.            |
| `customTitle` | Optional custom device title.                                       |

All device options except `idx` and the icons are optional.

**Device title behaviour:**

1. If `customTitle` is configured and not empty, it is displayed.
2. If `customTitle` is missing or empty, the device name from Domoticz is displayed.
3. If neither is available, `Unknown device` is displayed.

### Finding your Domoticz device IDX

1. Open your Domoticz web interface.
2. Navigate to the device you want to display.
3. Open the device details.
4. Find the device IDX.

Alternatively, you can use the Domoticz JSON API:

```text
http://YOUR-DOMOTICZ-IP:8080/json.htm?type=devices&filter=all&used=true
```

## Communication architecture

This version uses two JavaScript files:

**domoticz.js**

- Handles the MagicMirror display.
- Processes device updates.
- Applies custom titles, icons and visibility settings.

**node_helper.js**

- Communicates directly with the Domoticz API using Node.js.
- Retrieves device information using the device IDX.
- Handles HTTP requests, timeouts and communication errors.
- Sends device information to the MagicMirror frontend.

Using Node.js for API communication avoids browser CORS restrictions when MagicMirror and Domoticz are running on different devices.

## Troubleshooting

### Module only displays Loading...

Check that MagicMirror can communicate with Domoticz.

From the Raspberry Pi, run:

```bash
curl -i "http://YOUR-DOMOTICZ-IP:8080/json.htm?type=command&param=getdevices&rid=306"
```

Replace the IP address and IDX with your own values.

You should receive an HTTP 200 response and JSON containing the device information.

### Check MagicMirror logs

```bash
pm2 logs mm --lines 100
```

Look for messages starting with `Domoticz:`.

### Check JavaScript syntax

```bash
cd ~/MagicMirror/modules/domoticz

node --check domoticz.js
node --check node_helper.js
```

### Verify your device IDX

Make sure the IDX in `config.js` matches the device IDX in Domoticz.

## Credits

The original MMM-domoticz module was developed by **Mathias Arvidsson**.

Original repository:

[https://github.com/M-Arvidsson/MMM-domoticz](https://github.com/M-Arvidsson/MMM-domoticz)

This version is a modified and extended implementation of the original project.

## License

This project is distributed under the **GNU General Public License v3.0 (GPL-3.0)**.

Original copyright notices are retained. Modifications and extensions are attributed to their respective contributors.

See the `LICENSE` file for the full license text.
