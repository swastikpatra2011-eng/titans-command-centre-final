#!/usr/bin/env python3
"""DPSBE Titans Raspberry Pi 5 telemetry bridge.

Reads newline-delimited JSON from the Arduino Mega over USB serial and
broadcasts packets to browser clients over WebSocket.
"""
import asyncio
import json
import os
import time
from datetime import datetime, timezone

import psutil
import serial
import websockets

SERIAL_PORT = os.getenv("TITANS_SERIAL_PORT", "/dev/ttyACM0")
BAUD_RATE = int(os.getenv("TITANS_BAUD", "115200"))
HOST = os.getenv("TITANS_WS_HOST", "0.0.0.0")
PORT = int(os.getenv("TITANS_WS_PORT", "8765"))

clients = set()
latest = {"type": "status", "pi_online": True, "arduino_online": False}


async def broadcast(packet):
    if not clients:
        return
    payload = json.dumps(packet, separators=(",", ":"))
    await asyncio.gather(*(client.send(payload) for client in list(clients)),
                         return_exceptions=True)


async def websocket_handler(websocket):
    clients.add(websocket)
    try:
        await websocket.send(json.dumps(latest))
        await websocket.wait_closed()
    finally:
        clients.discard(websocket)


async def serial_reader():
    global latest
    while True:
        try:
            print(f"[serial] Opening {SERIAL_PORT} at {BAUD_RATE} baud")
            with serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1) as ser:
                latest["arduino_online"] = True
                await broadcast({"type": "status", **latest})
                while True:
                    raw = await asyncio.to_thread(ser.readline)
                    if not raw:
                        continue
                    try:
                        packet = json.loads(raw.decode("utf-8", errors="ignore").strip())
                        if not isinstance(packet, dict):
                            continue
                        packet["type"] = "telemetry"
                        packet["received_at"] = datetime.now(timezone.utc).isoformat()
                        latest = {**latest, **packet, "arduino_online": True}
                        await broadcast(packet)
                    except (json.JSONDecodeError, UnicodeDecodeError):
                        print(f"[serial] Ignoring non-JSON line: {raw[:100]!r}")
        except (serial.SerialException, OSError) as exc:
            latest["arduino_online"] = False
            await broadcast({"type": "status", **latest, "message": str(exc)})
            print(f"[serial] {exc}; retrying in 3 seconds")
            await asyncio.sleep(3)


async def pi_status():
    global latest
    while True:
        try:
            packet = {
                "type": "status",
                "pi_online": True,
                "cpu_percent": psutil.cpu_percent(interval=None),
                "ram_percent": psutil.virtual_memory().percent,
                "cpu_temp_c": None,
                "uptime_s": int(time.time() - psutil.boot_time()),
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
            try:
                temps = psutil.sensors_temperatures()
                for entries in temps.values():
                    if entries:
                        packet["cpu_temp_c"] = round(entries[0].current, 1)
                        break
            except (AttributeError, OSError):
                pass
            latest = {**latest, **packet}
            await broadcast(packet)
        except Exception as exc:
            print(f"[status] {exc}")
        await asyncio.sleep(2)


async def main():
    print(f"[Titans bridge] WebSocket listening on ws://{HOST}:{PORT}/ws")
    async with websockets.serve(websocket_handler, HOST, PORT,
                                ping_interval=20, ping_timeout=20):
        await asyncio.gather(serial_reader(), pi_status())


if __name__ == "__main__":
    asyncio.run(main())
