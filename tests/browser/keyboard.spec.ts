/**
 * Keyboard, PDOM and pointer regressions for the three Slope Fields screens.
 */
import { expect, type Page, test } from "@playwright/test";

async function openHarvesting(page: Page): Promise<void> {
  await page.goto("/?ea&screens=3");
  await page.getByRole("button", { name: /^Model/ }).press("Enter");
  await page.getByRole("option", { name: "Logistic with harvesting", exact: true }).press("Enter");
}

test("Slope Field: ArrowUp on the initial-point handle raises y₀ in the details", async ({ page }) => {
  await page.goto("/?ea&screens=1");
  const handle = page.getByText("Initial point", { exact: true });
  await handle.focus();
  await handle.press("ArrowUp");
  // Default (x₀, y₀) = (0, 0.5); one up-step of 0.1 → y₀ = 0.6.
  await expect(page.getByText(/\(x₀, y₀\) = \(0,\s*0\.6\)/)).toBeAttached();
});

test("Euler: Step three times updates the details step count", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  const step = page.getByRole("button", { name: "Step", exact: true });
  await step.press("Enter");
  await step.press("Enter");
  await step.press("Enter");
  await expect(page.getByText(/steps 3 of/)).toBeAttached();
});

test("Euler: keyboard equation change is reflected in the details", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  // Default equation is y′ = y; pick y′ = x from the list.
  const equation = page.getByRole("button", { name: /^Equation/ });
  await equation.press("Enter");
  await page.getByRole("option", { name: "y′ = x", exact: true }).press("Enter");
  // Details template starts with the equation latex followed by ". h =".
  await expect(page.getByText(/y′ = x\. h =/)).toBeAttached();
});

test("Growth Models: raising H past rK/4 announces no equilibria in the details", async ({ page }) => {
  await openHarvesting(page);

  // Defaults: r = 0.8, K = 10 → rK/4 = 2; H starts at 1 with step 0.1.
  const harvest = page.getByRole("slider", { name: "Harvest rate H", exact: true });
  await harvest.focus();
  for (let i = 0; i < 15; i++) {
    await harvest.press("ArrowRight");
  }
  await expect(page.getByText(/Logistic with harvesting:.*No equilibria:/)).toBeAttached();
});

test("Growth Models: shows extinction below rK/4 when the initial population is low", async ({ page }) => {
  await openHarvesting(page);
  const initialPopulation = page.getByRole("slider", { name: "Initial P₀", exact: true });
  for (let i = 0; i < 15; i++) {
    await initialPopulation.press("ArrowLeft");
  }
  const details = page.getByText(/Logistic with harvesting:.*P₀ = 0\.5/);
  await expect(details).toContainText("Extinction time: 0.63");
});

test("Growth Models: decimal slider settings preserve the semistable critical equilibrium", async ({ page }) => {
  await openHarvesting(page);
  const capacity = page.getByRole("slider", { name: "Carrying capacity K", exact: true });
  await capacity.press("ArrowRight");
  await capacity.press("ArrowRight");
  const harvest = page.getByRole("slider", { name: "Harvest rate H", exact: true });
  for (let i = 0; i < 12; i++) {
    await harvest.press("ArrowRight");
  }
  const details = page.getByText(/Logistic with harvesting: r = 0\.8, K = 11, H = 2\.2,/);
  await expect(details).toContainText("5.5 (semistable)");
});

test("Slope Field: the circle equation's curve ends at y = 0", async ({ page }) => {
  await page.goto("/?ea&screens=1&equation=circle");
  await expect(page.getByText(/ends at the line y = 0/)).toBeAttached();
});

test("Slope Field: arrows per row can return to its default", async ({ page }) => {
  await page.goto("/?ea&screens=1");
  const density = page.getByRole("slider", { name: "Arrows per row", exact: true });
  await density.press("ArrowRight");
  await expect(density).toHaveAttribute("aria-valuetext", /^23\s*$/);
  await density.press("ArrowLeft");
  await expect(density).toHaveAttribute("aria-valuetext", /^21\s*$/);
});

test("Euler: the question, the verdict and the readouts are available as text", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  await expect(page.getByText(/will Euler land above, on or below/)).toBeAttached();
  await expect(page.getByRole("checkbox", { name: "RK4", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Below", exact: true }).press("Enter");
  const verdict = "Right. Euler finishes below the exact solution.";
  await expect(page.locator("[aria-live]", { hasText: verdict }).first()).toBeAttached();
  await expect(page.locator("p.a11y-pdom-element", { hasText: verdict })).toBeAttached();
  await expect(page.getByText(/^Euler at x = 0: 1 .*exact: 1 /)).toBeAttached();
  await expect(page.getByRole("checkbox", { name: "RK4", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Step", exact: true }).press("Enter");
  await expect(page.getByText("Step 1: x = 0.2, y = 1.2, slope 1.2.")).toBeAttached();
});

test("Euler: no prediction is judged when the exact solution ends before x_end", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  await page.getByRole("button", { name: /^Equation/ }).press("Enter");
  await page.getByRole("option", { name: "y′ = −x / y", exact: true }).press("Enter");
  const xEnd = page.getByText("End x", { exact: true });
  for (let i = 0; i < 10; i++) {
    await xEnd.press("ArrowRight");
  }
  await expect(page.getByText(/^The exact solution does not reach x_end/)).toBeAttached();
  await expect(page.getByRole("button", { name: "On it", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Show all", exact: true }).press("Enter");
  await expect(page.locator("p", { hasText: /exact: — {3}error: —/ })).toBeAttached();
  await expect(page.getByText(/NaN/)).toHaveCount(0);
});

test("Growth Models: dragging the initial value follows the pointer at a constant scale", async ({ page }) => {
  // The 1024 × 618 layout plus the 40-pixel navigation bar, so one CSS pixel is one layout pixel.
  await page.setViewportSize({ width: 1024, height: 658 });
  await page.goto("/?ea&screens=3");
  await page.getByRole("button", { name: /^Model/ }).press("Enter");
  await page.getByRole("option", { name: "Exponential growth / decay", exact: true }).press("Enter");
  const slider = page.getByRole("slider", { name: "Initial y₀", exact: true });
  const value = async () => Number(await slider.getAttribute("aria-valuetext"));
  await expect(slider).toHaveAttribute("aria-valuetext", /^1\s*$/);

  // The plot starts at (32, 107), is 250 px high and spans y = −0.55 to 1.15e³.
  const yMax = 1.15 * Math.exp(3);
  const x = 32;
  const y = 107 + (250 * (yMax - 1)) / (yMax + 0.55);
  await page.mouse.move(x, y);
  await page.mouse.down();
  const perPixel = (yMax + 0.55) / 250;
  for (let i = 1; i <= 20; i++) {
    await page.mouse.move(x, y - i);
    await expect.poll(async () => Math.abs((await value()) - (1 + i * perPixel))).toBeLessThan(0.15);
  }
  await page.mouse.up();
});
