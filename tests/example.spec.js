import { test, expect } from "@playwright/test";
import { chromium } from "playwright";

const { email, password } = require("../user");

test.describe("Авторизация на netology.ru", () => {
  test("успешная авторизация с проверкой CAPTCHA", async ({ page }) => {
    await page.goto("https://netology.ru/");
    await page.getByRole("link", { name: "Войти" }).click();
    await page.getByText("Другие способы входа").click();
    await page.getByText("Войти по почте").click();

    await page.getByRole("textbox", { name: "Email" }).fill(email);
    await page.getByRole("textbox", { name: "Пароль" }).fill(password);
    await page.getByTestId("login-submit-btn").click();

    const captchaFrame = page
      .frameLocator('iframe[src*="smartcaptcha.yandexcloud.net"]')
      .first();

    try {
      await expect(captchaFrame.getByRole("dialog")).toBeVisible({
        timeout: 5000,
      });
      console.log("CAPTCHA обнаружена — требуется ручное прохождение");
    } catch (error) {
      console.log("CAPTCHA не появилась — авторизация прошла успешно");
    }

    await expect(page.getByText("Личный кабинет")).toBeVisible();
  });

  test("неудачная авторизация с неверными данными", async ({ page }) => {
    await page.goto("https://netology.ru/");
    await page.getByRole("link", { name: "Войти" }).click();
    await page.getByText("Другие способы входа").click();
    await page.getByText("Войти по почте").click();

    await page.getByRole("textbox", { name: "Email" }).fill("ehfuhweofhvohv");
    await page.getByRole("textbox", { name: "Пароль" }).fill("95747584753484");
    await page.getByTestId("login-submit-btn").click();

    await expect(page.getByText("Неверный email или пароль")).toBeVisible({
      timeout: 3000,
    });

    const captchaLocator = page.locator(
      'iframe[src*="smartcaptcha.yandexcloud.net"]',
    );
    await expect(captchaLocator).toBeHidden();
  });
});
