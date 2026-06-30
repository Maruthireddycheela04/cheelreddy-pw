/**
 * TASK 2 — Step Definitions for UI Component Handling
 * Website: https://the-internet.herokuapp.com
 *
 * TODO:
 *   1. Write Gherkin scenarios in features/task2-ui-components.feature
 *   2. Implement matching step definitions below
 *
 * Requirements:
 *   - Handle dropdowns, JS alerts/confirms/prompts, dynamic loading
 *   - Interact with iframes (TinyMCE editor) and multiple browser windows
 *   - Use Playwright's dialog handling (page.on('dialog', ...)) for JS alerts
 *   - Use context.waitForEvent('page') to capture new tabs
 *   - Leverage auto-wait — do NOT use hardcoded waits
 *   - Hint: for TinyMCE, use tinymce.activeEditor JS API to set/get content
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, Browser, BrowserContext, Page, expect } from '@playwright/test';

setDefaultTimeout(30_000);

let browser: Browser;
let context: BrowserContext;
let page: Page;

Before({ tags: '@task2' }, async function () {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  context = await browser.newContext();
  page = await context.newPage();
});

After({ tags: '@task2' }, async function () {
  await browser.close();
});

let newPage: Page;

Given('I am on the dropdown page', async function () {
  await page.goto('https://the-internet.herokuapp.com/dropdown');
});

Then('the dropdown element is visible', async function () {
  await expect(page.locator('#dropdown')).toBeVisible();
});

When('I select {string} from the dropdown by text', async function (optionText: string) {
  await page.selectOption('#dropdown', { label: optionText });
});

Then('the selected option should be {string}', async function (optionText: string) {
  const selectedText = await page.locator('#dropdown').evaluate(
    (el: HTMLSelectElement) => el.options[el.selectedIndex].text
  );
  expect(selectedText).toBe(optionText);
});

When('I select option by value {string}', async function (value: string) {
  await page.selectOption('#dropdown', { value });
});

Then('{string} should not be selected', async function (optionText: string) {
  const selectedText = await page.locator('#dropdown').evaluate(
    (el: HTMLSelectElement) => el.options[el.selectedIndex].text
  );
  expect(selectedText).not.toBe(optionText);
});

Given('I am on the JS alerts page', async function () {
  await page.goto('https://the-internet.herokuapp.com/javascript_alerts');
});

When('I click the JS Alert button and accept the alert', async function () {
  page.once('dialog', async (dialog) => { await dialog.accept(); });
  await page.click('button:has-text("Click for JS Alert")');
});

Then('the result message shows {string}', async function (message: string) {
  await expect(page.locator('#result')).toContainText(message);
});

When('I click the JS Confirm button and dismiss the confirmation', async function () {
  page.once('dialog', async (dialog) => { await dialog.dismiss(); });
  await page.click('button:has-text("Click for JS Confirm")');
});

When('I click the JS Prompt button and enter {string}', async function (text: string) {
  page.once('dialog', async (dialog) => { await dialog.accept(text); });
  await page.click('button:has-text("Click for JS Prompt")');
});

Given('I am on the dynamic loading page', async function () {
  await page.goto('https://the-internet.herokuapp.com/dynamic_loading/1');
});

Then('the loading text {string} is not visible', async function (_text: string) {
  await expect(page.locator('#finish')).not.toBeVisible();
});

When('I click the Start loading button', async function () {
  await page.click('#start button');
});

When('I wait for the loading indicator to finish', async function () {
  await expect(page.locator('#loading')).not.toBeVisible({ timeout: 15_000 });
});

Then('the text {string} is now visible', async function (_text: string) {
  await expect(page.locator('#finish h4')).toBeVisible();
  await expect(page.locator('#finish h4')).toHaveText('Hello World!');
});

Then('the loading bar is no longer visible', async function () {
  await expect(page.locator('#loading')).not.toBeVisible();
});

Given('I am on the iframe page', async function () {
  await page.goto('https://the-internet.herokuapp.com/iframe');
});

When('I clear the iframe editor content', async function () {
  await page.waitForFunction(() => typeof (window as any).tinymce !== 'undefined');
  await page.evaluate(() => (window as any).tinymce.activeEditor.setContent(''));
});

When('I type {string} into the iframe editor', async function (text: string) {
  await page.evaluate((t: string) => (window as any).tinymce.activeEditor.setContent(t), text);
});

Then('the iframe editor contains {string}', async function (text: string) {
  const content: string = await page.evaluate(
    () => (window as any).tinymce.activeEditor.getContent({ format: 'text' })
  );
  expect(content.trim()).toContain(text);
});

Then('the iframe page heading is visible', async function () {
  await expect(page.locator('h3')).toBeVisible();
});

Given('I am on the windows page', async function () {
  await page.goto('https://the-internet.herokuapp.com/windows');
});

When('I click the link that opens a new tab', async function () {
  const [tab] = await Promise.all([
    context.waitForEvent('page'),
    page.click('a[href="/windows/new"]'),
  ]);
  await tab.waitForLoadState();
  newPage = tab;
});

Then('the new window URL contains {string}', async function (path: string) {
  expect(newPage.url()).toContain(path);
});

Then('the new window heading is {string}', async function (heading: string) {
  await expect(newPage.locator('h3')).toHaveText(heading);
});

When('I close the new window', async function () {
  await newPage.close();
});

Then('the original window shows {string}', async function (text: string) {
  await expect(page.locator('h3')).toContainText(text);
});
