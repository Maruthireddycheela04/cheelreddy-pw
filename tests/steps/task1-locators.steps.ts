/**
 * TASK 1 — Step Definitions for Locators & Assertions
 * Website: https://the-internet.herokuapp.com
 *
 * TODO:
 *   1. Write Gherkin scenarios in features/task1-locators.feature
 *   2. Implement matching step definitions below
 *
 * Requirements:
 *   - Use robust locators (role-based, label-based, or semantic selectors)
 *   - Include meaningful assertions in every Then step
 *   - Do NOT use hardcoded waits (page.waitForTimeout)
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, Browser, Page, expect } from '@playwright/test';

setDefaultTimeout(30_000);

let browser: Browser;
let page: Page;

Before({ tags: '@task1' }, async function () {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext();
  page = await context.newPage();
});

After({ tags: '@task1' }, async function () {
  await browser.close();
});

Given('I am on the login page', async function () {
  await page.goto('https://the-internet.herokuapp.com/login');
});

Then('the page heading should contain {string}', async function (heading: string) {
  await expect(page.locator('h2')).toContainText(heading);
});

Then('the username field is visible', async function () {
  await expect(page.locator('#username')).toBeVisible();
});

Then('the password field is visible', async function () {
  await expect(page.locator('#password')).toBeVisible();
});

Then('the login button is visible with text {string}', async function (text: string) {
  await expect(page.getByRole('button', { name: text })).toBeVisible();
});

When('I enter username {string} and password {string}', async function (username: string, password: string) {
  await page.fill('#username', username);
  await page.fill('#password', password);
});

When('I click the login button', async function () {
  await page.click('button[type="submit"]');
});

Then('the URL should contain {string}', async function (path: string) {
  await expect(page).toHaveURL(new RegExp(path));
});

Then('the flash message should contain {string}', async function (message: string) {
  await expect(page.locator('#flash')).toContainText(message);
});

Then('the logout button should be visible', async function () {
  await expect(page.getByRole('link', { name: /Logout/i })).toBeVisible();
});

Then('the URL should not contain {string}', async function (path: string) {
  expect(page.url()).not.toContain(path);
});

Given('I am on the number inputs page', async function () {
  await page.goto('https://the-internet.herokuapp.com/inputs');
});

Then('the number input should be visible and empty', async function () {
  const input = page.locator('input[type="number"]');
  await expect(input).toBeVisible();
  await expect(input).toHaveValue('');
});

When('I type {string} in the number input', async function (value: string) {
  await page.locator('input[type="number"]').fill(value);
});

Then('the number input value should be {string}', async function (value: string) {
  await expect(page.locator('input[type="number"]')).toHaveValue(value);
});

When('I clear the number input field', async function () {
  await page.locator('input[type="number"]').fill('');
});

Then('the number input should be empty', async function () {
  await expect(page.locator('input[type="number"]')).toHaveValue('');
});
