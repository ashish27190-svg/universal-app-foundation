import { chromium, expect } from '@playwright/test';
const origin = 'http://127.0.0.1:4180';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const external = [];
  const errors = [];
  page.on('request', request => { if (!request.url().startsWith(origin + '/')) external.push(request.url()); });
  page.on('pageerror', error => errors.push(error.name));
  await page.goto(origin);
  await expect(page.getByText('Synthetic session only')).toBeVisible();
  await page.getByLabel('Task title').fill('Sample task');
  await page.getByRole('button', { name: 'Add task' }).click();
  let task = page.getByRole('group', { name: 'Sample task', exact: true });
  await expect(task).toBeVisible();
  await task.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Task title').fill('Renamed task');
  await page.getByRole('button', { name: 'Save title' }).click();
  task = page.getByRole('group', { name: 'Renamed task', exact: true });
  await expect(task).toBeVisible();
  await task.getByRole('button', { name: 'Complete' }).click();
  await expect(task.getByText('Completed', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('1 of 1 completed');
  await task.getByRole('button', { name: 'Delete' }).click();
  await expect(task).toHaveCount(0);
  await page.getByRole('group', { name: 'Renamed task deleted' }).getByRole('button', { name: 'Restore' }).click();
  await expect(task.getByText('Completed', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('No tasks yet.')).toBeVisible();
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
  console.log('PASS: real Chromium task lifecycle, mobile-size viewport, session reset, no external requests or page errors.');
} finally {
  await browser.close();
}
