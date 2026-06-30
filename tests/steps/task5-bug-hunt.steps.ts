/**
 * TASK 5 — Step Definitions for Bug Hunt: Detect Defects
 * Website: https://www.saucedemo.com
 *
 * TODO:
 *   1. Write Gherkin scenarios in features/task5-bug-hunt.features
 *   2. Implement matching step definitions below
 *
 * Approach:
 *   - Login as standard_user → establish expected behavior (baseline)
 *   - Login as problem_user → run the same flow
 *   - Assert the SPECIFIC defect with a clear failure message
 *   - Document bugs with clear descriptions (console.log or annotations)
 *
 * Requirements:
 *   - Compare standard_user (baseline) vs problem_user (buggy)
 *   - Detect broken sorting and wrong cart items
 *   - Use data-test attributes for robust locators
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, Browser, Page, expect } from '@playwright/test';

setDefaultTimeout(60_000);

const BASE_URL = 'https://www.saucedemo.com';
const PASSWORD = 'secret_sauce';

let browser: Browser;
let page: Page;

Before({ tags: '@task5' }, async function () {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext();
  page = await context.newPage();
});

After({ tags: '@task5' }, async function () {
  await browser.close();
});

let baselineOrder: string[] = [];
let addedProductNames: string[] = [];

Given('I log in to SauceDemo as {string} with password {string}', async function (username: string, password: string) {
  await page.goto(BASE_URL);
  await page.fill('[data-test="username"]', username);
  await page.fill('[data-test="password"]', password);
  await page.click('[data-test="login-button"]');
  await page.waitForURL(/inventory/);
});

When('I sort the inventory by {string}', async function (sortLabel: string) {
  await page.selectOption('[data-test="product-sort-container"]', { label: sortLabel });
});

Then('I record the product order as baseline', async function () {
  baselineOrder = await page.locator('.inventory_item_name').allTextContents();
  console.log('Baseline product order (standard_user, Z to A):', baselineOrder);
});

When('I log out of SauceDemo and log in as {string} with password {string}',
  async function (username: string, password: string) {
    await page.click('#react-burger-menu-btn');
    await page.click('#logout_sidebar_link');
    await page.waitForURL(new RegExp(`^${BASE_URL}/?$`));
    await page.fill('[data-test="username"]', username);
    await page.fill('[data-test="password"]', password);
    await page.click('[data-test="login-button"]');
    await page.waitForURL(/inventory/);
  });

Then('the product order should differ from baseline', async function () {
  const problemOrder = await page.locator('.inventory_item_name').allTextContents();
  console.log('problem_user product order after Z to A sort:', problemOrder);
  expect(problemOrder).not.toEqual(baselineOrder);
});

Then('I log the sorting defect details', async function () {
  const problemOrder = await page.locator('.inventory_item_name').allTextContents();
  console.log('--- DEFECT: Sorting Bug ---');
  console.log('Expected (standard_user Z-A):', baselineOrder);
  console.log('Actual   (problem_user Z-A):', problemOrder);
  baselineOrder.forEach((name, idx) => {
    if (problemOrder[idx] !== name) {
      console.log(`  Position ${idx}: expected "${name}", got "${problemOrder[idx]}"`);
    }
  });
});

When('I click Add to Cart for the first 3 products and note their names', async function () {
  addedProductNames = [];
  const items = page.locator('[data-test="inventory-item"]');
  const count = Math.min(await items.count(), 3);
  for (let i = 0; i < count; i++) {
    const item = items.nth(i);
    const name = await item.locator('.inventory_item_name').textContent();
    addedProductNames.push(name!.trim());
    await item.locator('button').filter({ hasText: /add to cart/i }).click();
  }
  console.log('Clicked Add to Cart for:', addedProductNames);
});

When('I navigate to the SauceDemo cart', async function () {
  await page.click('[data-test="shopping-cart-link"]');
  await expect(page).toHaveURL(/cart/);
});

Then('the cart contents should differ from the clicked products', async function () {
  const cartItemNames = await page.locator('[data-test="inventory-item"] .inventory_item_name').allTextContents();
  const cartNames = cartItemNames.map((n) => n.trim());
  console.log('Expected cart items:', addedProductNames);
  console.log('Actual cart items:', cartNames);

  const mismatches: string[] = [];
  addedProductNames.forEach((name, idx) => {
    if (cartNames[idx] !== name) {
      mismatches.push(`Position ${idx}: clicked "${name}", cart shows "${cartNames[idx]}"`);
    }
  });

  if (mismatches.length > 0) {
    console.log('--- DEFECT: Wrong Cart Items ---');
    mismatches.forEach((m) => console.log(' ', m));
  }

  // Assert the bug exists: at least one cart item does not match what was clicked
  expect(mismatches.length).toBeGreaterThan(0);
});
