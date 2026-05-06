require("dotenv").config();
const fs = require("fs");
const path = require("path");
const TelegramBot = require("node-telegram-bot-api");
const cron = require("node-cron");

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.CHAT_ID;
const MONITOR_DIR = process.env.MONITOR_DIR;
var CHECK_INTERVAL_IN_MINUTS = process.env.CHECK_INTERVAL_IN_MINUTS || 10; // default to 60 minutes
const seconds = process.env.DISAPPEAR_TIMEOUT_SECONDS || 120; // defult to 120 seconds
const DISAPPEAR_TIMEOUT = seconds * 1000;
const TOPIC_ID = process.env.TOPIC_ID;

const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

const Interval_MINUTES = parseInt(CHECK_INTERVAL_IN_MINUTS);
if (isNaN(Interval_MINUTES) || Interval_MINUTES <= 0) {
  console.log("Invalid check interval, defaulting to 10 minutes");
  sendAlert("Invalid check interval, defaulting to 10 minutes");
  CHECK_INTERVAL_IN_MINUTS = 10;
} else {
  CHECK_INTERVAL_IN_MINUTS = Interval_MINUTES;
}

// Command handler to reply with chat ID
bot.onText(/\/id/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, `Chat ID: ${chatId}`);
});

// Command handler to manually check for files
bot.onText(/\/checksig/, (msg) => {
  // Use chat ID and topic ID from the command context for manual check
  if (msg.message_thread_id == TOPIC_ID && msg.chat.id == CHAT_ID) {
    MakeFileCheck(false);
  }
});

function sendAlert(message) {
  if (CHAT_ID) {
    const options = TOPIC_ID
      ? { message_thread_id: Number(TOPIC_ID) }
      : undefined;
    bot.sendMessage(CHAT_ID, message, options);
    console.log("Alert sent:", message);
  } else {
    console.log("Alert:", message);
  }
}

function MakeFileCheck(silent = false) {
  const IGNORED_FILES = ["Thumbs.db", "desktop.ini", ".DS_Store"];

  if (!MONITOR_DIR || !fs.existsSync(MONITOR_DIR)) {
    sendAlert(`Monitor directory not set or does not exist: ${MONITOR_DIR}`);
    return;
  }

  const files = fs
    .readdirSync(MONITOR_DIR)
    .filter((f) => !IGNORED_FILES.includes(f));

  if (files.length === 0) {
    console.log(`Silent: No files to check`);
    if (!silent) {
      sendAlert("אין קבצים לבדיקה");
    }
    return;
  } else {
    if (!silent) {
      sendAlert(`יש חשבונית בתיקייה, ממתין שתי דקות לבדוק אם היא משתחררת`);
      console.log(
        `${files.length} files found ,Monitoring ${files.length} files in ${MONITOR_DIR}...`,
      );
    }
  }

  setTimeout(() => {
    const remainingFiles = fs
      .readdirSync(MONITOR_DIR)
      .filter((f) => !IGNORED_FILES.includes(f));

    const stillThere = files.filter((f) => remainingFiles.includes(f));
    if (stillThere.length > 0) {
      const count = stillThere.length;
      const filesList = stillThere.join(", ");
      const plural = count > 1 ? "חשבוניות" : "חשבונית";
      const verb = count > 1 ? "שלא השתחררו" : "שלא השתחררה";
      let msg = "תקלה שרת חשבוניות:\nיש ";

      if (count === 1) {
        msg += `${plural} ${verb}\n${filesList}`;
      } else {
        msg += `${count} ${plural} ${verb}\n${filesList}`;
      }
      sendAlert(msg);
    } else if (!silent) {
      sendAlert(`חשבוניות השתחררו קשורה.\n${filesList}`);
    }
  }, DISAPPEAR_TIMEOUT);
}

cron.schedule(`*/${CHECK_INTERVAL_IN_MINUTS} 5-23 * * *`, () =>
  MakeFileCheck(true),
);

console.log("Telegram Bot Server Monitor started.");
