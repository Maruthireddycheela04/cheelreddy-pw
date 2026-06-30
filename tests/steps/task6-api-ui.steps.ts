/**
 * TASK 6 — Step Definitions for API + Browser (API UI) Testing
 *
 * Reference Task 4 for API shapes and assertions:
 *   API: https://dummyjson.com
 *   Feature: tests/features/task4-api.feature
 *   Steps: tests/steps/task4-api.steps.ts
 *
 * TODO:
 *   1. Write Gherkin scenarios in features/task6-api-ui.feature
 *   2. Implement matching step definitions below
 *
 * Requirements:
 *   - Use APIRequestContext for all programmatic HTTP calls (same as Task 4)
 *   - Use Playwright Page for browser navigation and visible text assertions
 *   - Do NOT use external HTTP libraries (axios, node-fetch, etc.)
 *   - Do NOT use hardcoded waits (page.waitForTimeout)
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, Browser, Page, request, APIRequestContext, APIResponse, expect } from '@playwright/test';

setDefaultTimeout(30_000);

const API_BASE = 'https://dummyjson.com';

let browser: Browser;
let page: Page;
let apiContext: APIRequestContext;

Before({ tags: '@task6' }, async function () {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext();
  page = await context.newPage();
  apiContext = await request.newContext({ baseURL: API_BASE });
});

After({ tags: '@task6' }, async function () {
  await apiContext.dispose();
  await browser.close();
});

let apiResponse: APIResponse;
let apiResponseBody: Record<string, any>;
let firstUserEmail: string;

When('I make a GET API call to {string}', async function (url: string) {
  apiResponse = await apiContext.get(url);
  apiResponseBody = await apiResponse.json();
});

Then('the API response status code is {int}', async function (status: number) {
  expect(apiResponse.status()).toBe(status);
});

Then('the API response title is {string}', async function (title: string) {
  expect(apiResponseBody.title).toBe(title);
});

When('I open the browser at {string}', async function (url: string) {
  await page.goto(url);
  await page.waitForLoadState('networkidle');
});

Then('the browser page body contains {string}', async function (text: string) {
  const body = page.locator('body');
  await expect(body).toContainText(text);
});

Then('the API response users array has {int} items', async function (count: number) {
  expect(Array.isArray(apiResponseBody.users)).toBe(true);
  expect(apiResponseBody.users).toHaveLength(count);
  firstUserEmail = apiResponseBody.users[0].email as string;
});

Then('the browser page body contains the first user email', async function () {
  const body = page.locator('body');
  await expect(body).toContainText(firstUserEmail);
});

Then('the browser page body contains a not found message', async function () {
  const bodyText = await page.locator('body').textContent();
  expect(bodyText!.toLowerCase()).toContain('not found');
});
