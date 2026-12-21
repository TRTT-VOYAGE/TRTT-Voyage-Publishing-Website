"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");

function createWorker(cachedResponse = null) {
  let fetchHandler;
  const calls = [];
  const context = {
    self: {
      location: { origin: "https://site.test" },
      addEventListener(type, handler) {
        if (type === "fetch") fetchHandler = handler;
      }
    },
    caches: {
      async match(request) {
        calls.push(["cache", request.url]);
        return cachedResponse;
      }
    },
    async fetch(request) {
      calls.push(["network", request.url]);
      return { source: "network" };
    },
    URL
  };

  vm.runInNewContext(source, context);
  return { fetchHandler, calls };
}

function dispatch(fetchHandler, request) {
  let response;
  fetchHandler({
    request,
    respondWith(value) {
      response = value;
    }
  });
  return response;
}

test("service worker leaves non-GET requests untouched", () => {
  const { fetchHandler, calls } = createWorker();
  const response = dispatch(fetchHandler, {
    method: "POST",
    url: "https://site.test/api/command-center/chat"
  });

  assert.equal(response, undefined);
  assert.deepEqual(calls, []);
});

test("service worker leaves cross-origin GET requests untouched", () => {
  const { fetchHandler, calls } = createWorker();
  const response = dispatch(fetchHandler, {
    method: "GET",
    url: "https://api.example.test/data"
  });

  assert.equal(response, undefined);
  assert.deepEqual(calls, []);
});

test("same-origin GET requests use cached responses when available", async () => {
  const cached = { source: "cache" };
  const { fetchHandler, calls } = createWorker(cached);
  const response = await dispatch(fetchHandler, {
    method: "GET",
    url: "https://site.test/assets/app.js"
  });

  assert.equal(response, cached);
  assert.deepEqual(calls, [["cache", "https://site.test/assets/app.js"]]);
});

test("same-origin GET requests fall back to the network on a cache miss", async () => {
  const { fetchHandler, calls } = createWorker();
  const response = await dispatch(fetchHandler, {
    method: "GET",
    url: "https://site.test/api/public-tools"
  });

  assert.equal(response.source, "network");
  assert.deepEqual(calls, [
    ["cache", "https://site.test/api/public-tools"],
    ["network", "https://site.test/api/public-tools"]
  ]);
});
