# Raspberry Pi 5 telemetry bridge

This service carries **read-only telemetry** from the Arduino Mega to the Titans Command Centre over your local Wi-Fi. It does not send drive commands and does not replace the NRL Hexa controller.

## 1. Hardware/data path

`Sensors → Arduino Mega 2560 → USB cable → Raspberry Pi 5 → Wi-Fi WebSocket → browser dashboard`

Connect the Mega to the Pi with a USB data cable. Confirm the serial device on the Pi (`/dev/ttyACM0` or `/dev/ttyUSB0`).

## 2. Arduino serial contract

The Mega must print **one JSON object per line**, terminated by `Serial.println()`, at 115200 baud. Use the sensor names below; include only values that your firmware actually reads:

```json
{"ultrasonic_1_cm":25.4,"ultrasonic_2_cm":31.2,"ir_obstacle":"CLEAR","pir_motion":"IDLE","ms1100_raw":245,"ky038_raw":512}
```

Do not print debug text to the same serial port: non-JSON lines are ignored. Keep the field names exact for the dashboard cards.

## 3. Install on Raspberry Pi 5

```bash
sudo apt update
sudo apt install -y python3-venv python3-pip
cd raspberry_pi_bridge
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Find the Arduino serial port:

```bash
ls -l /dev/ttyACM* /dev/ttyUSB*
```

If permission is denied, add the Pi user to the serial group and sign out/in:

```bash
sudo usermod -aG dialout $USER
```

Start the service (replace the port if needed):

```bash
TITANS_SERIAL_PORT=/dev/ttyACM0 python bridge.py
```

The bridge listens on port `8765` and exposes the WebSocket path `/ws`.

## 4. Connect the dashboard

1. Put the Raspberry Pi 5 and the dashboard computer on the same trusted Wi-Fi/LAN.
2. Find the Pi's LAN IP with `hostname -I`.
3. Open the Titans dashboard → **Configuration**.
4. Enter `ws://PI_LAN_IP:8765/ws`, e.g. `ws://192.168.1.50:8765/ws`.
5. Select **SAVE & CONNECT**. The connection badge should change to PI CONNECTED when the bridge is reachable.

If the Pi is running a firewall, allow TCP port 8765 only on your trusted local network. Do not expose this unauthenticated development bridge to the public internet.

## 5. Supported fields

| Field | Meaning | Dashboard use |
|---|---|---|
| `ultrasonic_1_cm` | Ultrasonic sensor 1 distance | Sensor card |
| `ultrasonic_2_cm` | Ultrasonic sensor 2 distance | Sensor card |
| `ir_obstacle` | Your firmware's obstacle state | Sensor card |
| `pir_motion` | Your firmware's motion state | Sensor card |
| `ms1100_raw` | MS1100 analog/raw reading | Sensor card |
| `ky038_raw` | KY-038 analog/raw reading | Sensor card |
| `cpu_temp_c` | Pi CPU temperature when available | Diagnostic data |
| `cpu_percent` | Pi CPU load | Diagnostic data |
| `ram_percent` | Pi memory usage | Diagnostic data |

The Pi bridge forwards any extra JSON fields too. Sensor cards show `--` until a real packet arrives. This integration is telemetry-only; camera streaming is a separate media pipeline and is not enabled by this bridge.
