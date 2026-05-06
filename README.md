# Telegram Bot Server Monitor

This project is a Python-based Telegram bot that monitors a specific directory on a Windows 10 server. It checks every hour to see if files in the directory disappear within 20 seconds. If files do not disappear, the bot sends an alert via Telegram using the provided API token.

## Features

- Monitors a specified directory for file disappearance
- Sends alerts via Telegram if files remain after 20 seconds
- Runs checks every hour

## Setup

1. Install Node.js (https://nodejs.org/)
2. Install required packages:
   - Run this command in your project directory:
     ```
     npm install
     ```
   - This will install all dependencies listed in `package.json`.
   - If you have issues with `npm` not being recognized, ensure Node.js is added to your system PATH.
3. make a file .env in the same directory as the monitorBot.js
   and fill out the fields:

TELEGRAM_TOKEN=
CHAT_ID=
TOPIC_ID=
MONITOR_DIR=
CHECK_INTERVAL_IN_MINUTS=
DISAPPEAR_TIMEOUT_SECONDS=

## Usage

- Configure the directory to monitor in the script
- Set your Telegram bot token
- Run the script

## Security

Keep your Telegram bot token secure. Do not share it publicly.

---

_This README will be updated as the project progresses._
