/**
 * TASK 3 — Step Definitions for End-to-End Shopping Flow
 * Website: https://www.saucedemo.com
 *
 * TODO:
 *   1. Write Gherkin scenarios in features/task3-e2e-flow.feature
 *   2. Implement matching step definitions below
 *
 * Requirements:
 *   - Use SauceDemo's data-test attributes for robust locators
 *   - Verify prices, totals, and tax calculations
 *   - Every Then step must have at least one assertion
 *   - Do NOT use hardcoded waits
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, Browser, Page, expect } from '@playwright/test';

setDefaultTimeout(30_000);

let browser: Browser;
let page: Page;

Before({ tags: '@task3' }, async function () {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext();
  page = await context.newPage();
});

After({ tags: '@task3' }, async function () {
  await browser.close();
});


const SAUCE_URL = 'https://www.saucedemo.com';

function toDataTestId(name: string): string {
  return name.toLowerCase().replace(/ /g, '-');
}

let capturedPrices: number[] = [];
let itemTotal: number;
let taxAmount: number;

Given('I am logged in to SauceDemo as {string}', async function (username: string) {
  await page.goto(SAUCE_URL);
  await page.fill('[data-test="username"]', username);
  await page.fill('[data-test="password"]', 'secret_sauce');
  await page.click('[data-test="login-button"]');
  await page.waitForURL(/inventory/);
});

Then('I should be on the inventory page', async function () {
  await expect(page).toHaveURL(/inventory/);
  await expect(page.locator('[data-test="inventory-list"]')).toBeVisible();
});

Then('the default sort order should be {string}', async function (label: string) {
  const selectedText = await page.locator('[data-test="product-sort-container"]').evaluate(
    (el: HTMLSelectElement) => el.options[el.selectedIndex].text
  );
  expect(selectedText).toBe(label);
});

When('I sort products by {string}', async function (sortLabel: string) {
  await page.selectOption('[data-test="product-sort-container"]', { label: sortLabel });
});

Then('the product prices should be in ascending order', async function () {
  const texts = await page.locator('[data-test="inventory-item-price"]').allTextContents();
  capturedPrices = texts.map((t) => parseFloat(t.replace('$', '')));
  const sorted = [...capturedPrices].sort((a, b) => a - b);
  expect(capturedPrices).toEqual(sorted);
});

Then('the product prices should be in descending order', async function () {
  const texts = await page.locator('[data-test="inventory-item-price"]').allTextContents();
  capturedPrices = texts.map((t) => parseFloat(t.replace('$', '')));
  const sorted = [...capturedPrices].sort((a, b) => b - a);
  expect(capturedPrices).toEqual(sorted);
});

Then('the total number of products should be {int}', async function (count: number) {
  await expect(page.locator('[data-test="inventory-item"]')).toHaveCount(count);
});

When('I add {string} to the cart', async function (productName: string) {
  await page.click(`[data-test="add-to-cart-${toDataTestId(productName)}"]`);
});

Then('the cart badge should show {string}', async function (count: string) {
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText(count);
});

When('I navigate to the cart page', async function () {
  await page.click('[data-test="shopping-cart-link"]');
  await expect(page).toHaveURL(/cart/);
});

Then('the cart should contain {string}', async function (productName: string) {
  await expect(page.locator('.inventory_item_name', { hasText: productName })).toBeVisible();
});

When('I remove {string} from the cart', async function (productName: string) {
  await page.click(`[data-test="remove-${toDataTestId(productName)}"]`);
});

Then('the cart should not contain {string}', async function (productName: string) {
  await expect(page.locator('.inventory_item_name', { hasText: productName })).not.toBeVisible();
});

When('I click Continue Shopping', async function () {
  await page.click('[data-test="continue-shopping"]');
});

Then('the {string} button says {string}', async function (productName: string, label: string) {
  if (label === 'Remove') {
    await expect(page.locator(`[data-test="remove-${toDataTestId(productName)}"]`)).toBeVisible();
  } else {
    await expect(page.locator(`[data-test="add-to-cart-${toDataTestId(productName)}"]`)).toBeVisible();
  }
});

When('I click Checkout', async function () {
  await page.click('[data-test="checkout"]');
});

When('I fill in checkout details with first name {string} last name {string} zip {string}',
  async function (firstName: string, lastName: string, zip: string) {
    await page.fill('[data-test="firstName"]', firstName);
    await page.fill('[data-test="lastName"]', lastName);
    await page.fill('[data-test="postalCode"]', zip);
  });

When('I click Continue to overview', async function () {
  await page.click('[data-test="continue"]');
  await expect(page).toHaveURL(/checkout-step-two/);
});

Then('the item total should be {string}', async function (expected: string) {
  const text = await page.locator('[data-test="subtotal-label"]').textContent();
  expect(text).toContain(expected);
  itemTotal = parseFloat(expected.replace('$', ''));
});

Then('the tax amount should be greater than {string}', async function (minValue: string) {
  const text = await page.locator('[data-test="tax-label"]').textContent();
  taxAmount = parseFloat(text!.replace(/[^0-9.]/g, ''));
  const min = parseFloat(minValue.replace('$', ''));
  expect(taxAmount).toBeGreaterThan(min);
});

Then('the total should equal item total plus tax', async function () {
  const text = await page.locator('[data-test="total-label"]').textContent();
  const total = parseFloat(text!.replace(/[^0-9.]/g, ''));
  expect(Math.abs(total - (itemTotal + taxAmount))).toBeLessThan(0.01);
});

When('I click Finish', async function () {
  await page.click('[data-test="finish"]');
  await expect(page).toHaveURL(/checkout-complete/);
});

Then('the confirmation page should show {string}', async function (message: string) {
  await expect(page.locator('.complete-header')).toContainText(message);
});

Then('the dispatch message should be visible', async function () {
  await expect(page.locator('.complete-text')).toBeVisible();
});

When('I click Back Home', async function () {
  await page.click('[data-test="back-to-products"]');
});

Then('the cart should be empty', async function () {
  await expect(page.locator('[data-test="shopping-cart-badge"]')).not.toBeVisible();
});
