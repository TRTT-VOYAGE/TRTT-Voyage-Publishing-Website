"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=(file)=>fs.readFileSync(path.join(root,file),"utf8");
test("Telegram Serverless config serves PRAN and keeps news schedule disabled until channel setup",()=>{
 const config=JSON.parse(read("tgcloud.jsonc"));
 assert.equal(config.static.source,"pran-invoice");
 assert.equal(config.schedules["drdk-os-news"].task,"publishNews");
 assert.equal(config.schedules["drdk-os-news"].enabled,false);
 assert.equal(config.schedules["drdk-os-news"].input.channelId,"");
});
test("Bot handler uses the Telegram Serverless SDK and never embeds a bot token",()=>{
 const handler=read("tgcloud/handlers/message.js");
 assert.match(handler,/import \{ api \} from 'sdk'/);
 assert.match(handler,/api\.sendMessage/);
 assert.doesNotMatch(handler,/\d{7,}:[A-Za-z0-9_-]{20,}/);
});
test("Mini App health endpoint trusts platform-validated initData context",()=>{
 const endpoint=read("tgcloud/endpoints/health.js");
 assert.match(endpoint,/ctx\.initData\.user\.id/);
 assert.doesNotMatch(endpoint,/initDataUnsafe/);
});
test("PRAN app checks authenticated Telegram Serverless health",()=>{
 assert.match(read("pran-invoice/app.js"),/Serverless\.call\("health"/);
});
test("News task creates a baseline and records each send only after delivery",()=>{
 const task=read("tgcloud/tasks/publishNews.js");
 assert.match(task,/kv\.get\('drdk-news:initialized'\)/);
 assert.match(task,/await deliver\(post, channelId\);\s*\/\/ Persist each successful delivery immediately[\s\S]*?await markSent\(post\)/);
 assert.match(task,/Promise\.all\(FEEDS\.map\(readFeed\)\)/);
});
