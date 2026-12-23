import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const BASE = "/how-chat-apps-work/";
const pages = [
  { lang: "en", path: BASE, next: "Next step", send: "Send", open: "Open chat", resend: "Resend" },
  {
    lang: "ja",
    path: `${BASE}ja/`,
    next: "次のステップ",
    send: "送信",
    open: "チャットを開く",
    resend: "再送",
  },
] as const;

async function noOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

for (const p of pages) {
  test.describe(p.lang, () => {
    let errors: string[] = [];

    test.beforeEach(async ({ page }) => {
      errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(p.path);
    });

    test.afterEach(() => {
      expect(errors).toEqual([]);
    });

    test("renders every chapter with its diagram", async ({ page }) => {
      await expect(page.locator("html")).toHaveAttribute("lang", p.lang);
      await expect(page.locator("seq-player")).toHaveCount(7);
      for (const player of await page.locator("seq-player").all()) {
        await expect(player).toHaveClass(/is-live/);
        await expect(player.locator(".stage-count")).toHaveText(/^1 \/ \d+$/);
      }
      await noOverflow(page);
    });

    test("steps through a sequence with buttons and keys", async ({ page }) => {
      const player = page.locator('seq-player[data-seq="retry"]');
      await page.locator('a[href="#retry-1"]').first().click();
      await expect(player).toHaveAttribute("data-step", "0");
      await player.getByRole("button", { name: p.next }).click();
      await player.getByRole("button", { name: p.next }).click();
      await expect(player).toHaveAttribute("data-step", "2");
      await expect(player.locator(".step.is-current.step--lost")).toHaveCount(1);
      await player.locator(".stage").focus();
      await page.keyboard.press("ArrowLeft");
      await expect(player).toHaveAttribute("data-step", "1");
    });

    test("an in-text link jumps the diagram to that step", async ({ page }) => {
      await page.locator('a[href="#overview-8"]').first().click();
      await expect(page.locator('seq-player[data-seq="overview"]')).toHaveAttribute(
        "data-step",
        "7",
      );
    });

    test("keeps one step open and lets you pick any other from the list", async ({ page }) => {
      const player = page.locator('seq-player[data-seq="offline"]');
      const open = player.locator(".card-more:not([hidden])");
      await expect(open).toHaveCount(1);
      if ((page.viewportSize()?.width ?? 0) < 960) return;
      await player.locator('.card a[href="#offline-7"]').press("Enter");
      await expect(player).toHaveAttribute("data-step", "6");
      await expect(page).toHaveURL(/#offline-7$/);
      await expect(open).toHaveCount(1);
      await expect(player.locator("#offline-7 .card-body")).toBeVisible();
    });

    test("every label stays inside its box or bubble", async ({ page }) => {
      await page.evaluate(() => document.fonts.ready);
      const spills = await page.evaluate(() => {
        const out: string[] = [];
        const check = (text: Element, box: Element | null) => {
          const t = text.getBoundingClientRect();
          const b = box?.getBoundingClientRect();
          if (!b || t.width === 0) return;
          if (t.left < b.left + 1 || t.right > b.right - 1) out.push(text.textContent ?? "");
        };
        for (const g of document.querySelectorAll(".actor"))
          for (const t of g.querySelectorAll("text")) check(t, g.querySelector(".actor-box"));
        for (const g of document.querySelectorAll("a.step"))
          for (const t of g.querySelectorAll(".label")) check(t, g.querySelector(".bubble"));
        return out;
      });
      expect(spills).toEqual([]);
    });

    test("simulator: offline delivery, lost ACK, dedup and read", async ({ page }) => {
      const sim = page.locator(".sim");
      await sim.scrollIntoViewIfNeeded();
      const a = sim.locator('.phone[data-user="A"]');
      const b = sim.locator('.phone[data-user="B"]');
      await expect(page.locator("astro-island:has(.sim)")).not.toHaveAttribute("ssr");

      await b.getByRole("switch").uncheck();
      await a.getByRole("textbox").fill("hi");
      await a.getByRole("button", { name: p.send, exact: true }).click();
      await expect(b.locator(".theirs")).toHaveCount(0);
      await b.getByRole("switch").check();
      await expect(b.locator(".theirs")).toHaveCount(1);

      await sim.locator(".server").getByRole("switch").check();
      await a.getByRole("textbox").fill("twice?");
      await a.getByRole("button", { name: p.send, exact: true }).click();
      await a.getByRole("button", { name: p.resend }).click();
      await expect(sim.locator(".server tbody tr")).toHaveCount(2);
      await expect(b.locator(".theirs")).toHaveCount(2);

      await b.getByRole("button", { name: p.open }).click();
      await expect(a.locator('.mine small[data-status="read"]')).toHaveCount(2);
    });

    test("has no detectable accessibility violations", async ({ page }) => {
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  });
}

test("a step link in the URL opens that step", async ({ page }) => {
  await page.goto(`${BASE}#retry-3`);
  await expect(page.locator('seq-player[data-seq="retry"]')).toHaveAttribute("data-step", "2");
});

test("an out-of-range step link falls back to a real step", async ({ page }) => {
  await page.goto(`${BASE}#retry-99`);
  await expect(page.locator('seq-player[data-seq="retry"] .card.is-current')).toHaveCount(1);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every step's text is on the page", async ({ page }) => {
    await page.goto(BASE);
    const bodies = page.locator(".card-body");
    const n = await bodies.count();
    expect(n).toBeGreaterThan(0);
    for (const i of [0, Math.floor(n / 2), n - 1]) await expect(bodies.nth(i)).toBeVisible();
  });
});

test("language switch links the two versions", async ({ page }) => {
  await page.goto(BASE);
  await page.getByRole("link", { name: "日本語" }).click();
  await expect(page).toHaveURL(new RegExp(`${BASE}ja/$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
});
