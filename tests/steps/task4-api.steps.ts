/**
 * TASK 4 — Step Definitions for REST API Testing
 * API: https://dummyjson.com
 *
 * TODO:
 *   1. Write Gherkin scenarios in features/task4-api.feature
 *   2. Implement matching step definitions below
 *
 * Requirements:
 *   - Use Playwright's APIRequestContext for all HTTP calls
 *   - Do NOT use external HTTP libraries (axios, node-fetch, etc.)
 *   - Validate status codes, response body, data types, and errors
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { request, APIRequestContext, APIResponse, expect } from '@playwright/test';

setDefaultTimeout(30_000);

const API_BASE = 'https://dummyjson.com';

let apiContext: APIRequestContext;

Before({ tags: '@task4' }, async function () {
  apiContext = await request.newContext({ baseURL: API_BASE });
});

After({ tags: '@task4' }, async function () {
  await apiContext.dispose();
});

let lastResponse: APIResponse;
let lastResponseBody: Record<string, any>;

When('I send a GET request to {string}', async function (path: string) {
  lastResponse = await apiContext.get(path);
  lastResponseBody = await lastResponse.json();
});

Then('the response status should be {int}', async function (status: number) {
  expect(lastResponse.status()).toBe(status);
});

Then('the response {string} field should equal {int}', async function (field: string, value: number) {
  expect(lastResponseBody[field]).toBe(value);
});

Then('the {string} array should have {int} items', async function (arrayName: string, count: number) {
  expect(Array.isArray(lastResponseBody[arrayName])).toBe(true);
  expect(lastResponseBody[arrayName]).toHaveLength(count);
});

Then('each product should have id title price category and thumbnail fields', async function () {
  const products: any[] = lastResponseBody['products'];
  for (const product of products) {
    expect(product).toHaveProperty('id');
    expect(product).toHaveProperty('title');
    expect(product).toHaveProperty('price');
    expect(product).toHaveProperty('category');
    expect(product).toHaveProperty('thumbnail');
  }
});

Then('all product prices should be greater than {int}', async function (min: number) {
  const products: any[] = lastResponseBody['products'];
  for (const product of products) {
    expect(product.price).toBeGreaterThan(min);
  }
});

Then('the response email should be {string}', async function (email: string) {
  expect(lastResponseBody.email).toBe(email);
});

Then('the response should contain a {string} field', async function (field: string) {
  expect(lastResponseBody).toHaveProperty(field);
});

When('I send a POST request to {string} with body:', async function (path: string, body: string) {
  lastResponse = await apiContext.post(path, { data: JSON.parse(body) });
  lastResponseBody = await lastResponse.json();
});

Then('the response {string} should equal {string}', async function (field: string, value: string) {
  expect(lastResponseBody[field]).toBe(value);
});

Then('the response should have a numeric {string} field', async function (field: string) {
  expect(typeof lastResponseBody[field]).toBe('number');
});

When('I send a PUT request to {string} with body:', async function (path: string, body: string) {
  lastResponse = await apiContext.put(path, { data: JSON.parse(body) });
  lastResponseBody = await lastResponse.json();
});

When('I send a PATCH request to {string} with body:', async function (path: string, body: string) {
  lastResponse = await apiContext.patch(path, { data: JSON.parse(body) });
  lastResponseBody = await lastResponse.json();
});

When('I send a DELETE request to {string}', async function (path: string) {
  lastResponse = await apiContext.delete(path);
  lastResponseBody = await lastResponse.json();
});

Then('the response boolean field {string} should be true', async function (field: string) {
  expect(lastResponseBody[field]).toBe(true);
});

Then('the response should contain an {string} field', async function (field: string) {
  expect(lastResponseBody).toHaveProperty(field);
});
