import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const url = process.argv[2] ?? "http://127.0.0.1:3000/";
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const press = key => page.keyboard.press(key);
  const tap = name => page.getByRole("button", { name, exact: true }).tap();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.locator(".flow .team img").evaluate(image => image.decode());
  await tap("Watch them dive");
  assert(await page.locator("dialog[open] video").evaluate(video => video.paused && video.src.endsWith("robots-in-water.mp4")));
  await page.getByRole("button", { name: "Avigliana" }).tap();
  await page.getByText("Nereo with the civil protection divers, November 2026").waitFor();
  await page.touchscreen.tap(5, 5);
  assert.equal(await page.locator("dialog[open]").count(), 0, "a tap outside closes the film");
  await page.getByRole("button", { name: "Look inside" }).press("Enter");
  await page.locator(".inspect.nereo:not([inert])").waitFor();
  assert.equal(await page.locator(":focus").innerText(), "Exploded");
  await tap("Ping1D altimeter, Nereo");
  await tap("Next part");
  assert.equal(await page.locator("dialog[open] h2").innerText(), "Thrusters");
  await press("Escape");
  assert.equal(await page.locator(":focus").getAttribute("aria-label"), "Ping1D altimeter, Nereo");
  for (const part of ["Flight controller", "Battery"]) {
    await tap(part + ", Nereo");
    assert.equal(await page.locator("dialog[open] h2").innerText(), part);
    await page.locator("dialog[open] img").evaluate(image => image.decode());
    await press("Escape");
  }
  assert.equal(await page.getByRole("button", { name: "Gripper, EVA" }).count(), 0);
  await tap("EVA");
  await tap("Gripper, EVA");
  assert.equal(await page.locator("dialog[open] h2").innerText(), "Gripper");
  await press("Escape");
  assert.equal(await page.locator(".boards-list button").count(), 2);
  assert.equal(await page.locator('main a[href="/drive"]').count(), 1);
  assert.match(await (await page.request.get(url + "drive")).text(), /property="og:image" content="[^"]*\/drive\/opengraph-image/);
  await page.locator(".board img[alt='Flight controller, Nereo']").evaluate(image => image.decode());
  await tap("Power board for Our next ROV");
  await tap("See the back");
  await page.locator(".board img[alt='Power board, Our next ROV, from the back']").evaluate(image => image.decode());
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await tap("Back to top");
  await page.waitForFunction(() => window.scrollY === 0);
  await tap("Drawing");
  await page.locator('[data-step="2"]').waitFor();
  await tap("Vehicles");
  await page.locator('[data-step="0"]').waitFor();
  assert.equal(await page.evaluate(() => performance.getEntriesByType("resource")
    .some(r => r.name.endsWith(".glb"))), false);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload({ waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.8));
  await page.locator(".nereo canvas:not([hidden])").waitFor();
  await page.locator(".nereo canvas:not([hidden])").waitFor();
  await tap("Exploded");
  await page.locator(".inspect.nereo:not([inert])").waitFor();
  await tap("Vehicles");
  await page.locator('[data-step="0"]').waitFor();
  await page.waitForFunction(() => window.scrollY === 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);

  await page.route("**/*.glb", route => route.fulfill({ status: 503 }));
  await page.reload({ waitUntil: "networkidle" });
  await tap("Exploded");
  await page.locator(".inspect.nereo:not([inert])").waitFor();
  assert(await page.locator(".nereo canvas").isHidden());
  assert(await page.locator(".nereo .posed").isVisible());
  assert(await page.locator(".eva canvas").isHidden());
  assert(await page.locator(".eva .posed").isVisible());
  await tap("EVA");
  assert.equal(await page.locator(".choice [aria-pressed=true]").innerText(), "EVA");
  await tap("Camera, EVA");
  await press("Escape");
  await page.unroute("**/*.glb");
  await page.goto(url + "team", { waitUntil: "networkidle" });
  await page.locator('.course a[href="#y2023"]').tap();
  await page.locator('.course a[href="#y2023"][aria-current]').waitFor();
  const lake = page.locator(".orfu h3 button");
  await lake.press("Enter");
  await page.locator('.orfu h3 button[aria-expanded="true"]').waitFor();
  assert.equal(await page.locator(".ashore button, .vacant").count(), 0);
  await page.evaluate(() => window.scrollBy(0, document.querySelector(".stack").getBoundingClientRect().bottom - window.innerHeight - 40));
  await page.locator(".avigliana-2[data-active]").waitFor();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator(".po").hover();
  assert.equal(await page.locator(".po h3 button").getAttribute("aria-expanded"), "true");
  await page.setViewportSize({ width: 390, height: 844 });
  const sea = page.getByRole("button", { name: /^Liguria/ });
  await sea.press("Enter");
  await page.locator('.liguria h3 button[aria-expanded="true"]').waitFor();
  const division = page.getByRole("button", { name: /^Electronic/ });
  await division.press("Enter");
  assert.equal(await division.getAttribute("aria-expanded"), "true");
  assert(await page.locator("[data-open] .members li").first().evaluate(li => {
    const row = li.closest("[data-open]").getBoundingClientRect();
    return li.getBoundingClientRect().top >= row.top;
  }), "members stay inside their division");
  await page.getByRole("searchbox").fill("gianni");
  assert.equal(await page.getByRole("status").innerText(), "1 person found");
  await page.getByRole("searchbox").fill("zzz");
  assert.match(await page.getByRole("status").innerText(), /No one called/);
  await page.getByRole("searchbox").fill("");

  await page.goto(url + "donate");
  assert.equal(page.url(), url + "support");
  await page.getByText("€100+", { exact: true }).last().waitFor();
  await page.getByRole("radio", { name: "€50" }).check();
  await page.getByText("Sensors and electronics.", { exact: true }).waitFor();
  assert.match(await page.getByRole("link", { name: "Donate" }).getAttribute("href"), /^https:\/\/sostieni\.polito\.it\//);
  // Never reach the real form service from a test.
  await page.route("https://api.web3forms.com/**", route => route.fulfill({ status: 500 }));
  await page.goto(url + "contact");
  await page.getByLabel("Name and surname").fill("Test");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Message").fill("Test");
  await tap("Send message");
  assert.equal(await page.getByRole("status").innerText(), "", "the privacy box is required");
  await page.getByRole("checkbox", { name: /privacy/ }).check();
  await tap("Send message");
  await page.getByText("Your message wasn’t sent.", { exact: false }).waitFor();
  assert.equal(await page.getByLabel("Message").inputValue(), "Test");
  await page.unroute("https://api.web3forms.com/**");
  // Old addresses are in search results and shared links.
  for (const [from, to] of [["about", "team"], ["about-us", "team"], ["privacy-policy", "privacy"], ["sponsors", "support"], ["flow", ""], ["prototypes", ""], ["prototypes/eva", ""]]) {
    await page.goto(url + from);
    assert.equal(page.url(), url + to);
  }
  await page.goto(url + "drive");
  await tap("Dive");
  await page.locator('.d-sea[data-mode="dive"]').waitFor();
  assert.equal(await page.locator(":focus").getAttribute("aria-label"), "Nereo’s controls");
  const stick = await page.getByRole("group", { name: "Right stick: depth and turn" }).locator(".d-pad").boundingBox();
  await page.mouse.move(stick.x + stick.width / 2, stick.y + stick.height / 2);
  await page.mouse.down();
  await page.mouse.move(stick.x + stick.width / 2, stick.y + stick.height);
  await page.waitForFunction(() => Number(document.querySelector(".d-deep").textContent) > 1.6);
  await page.mouse.up();
  await tap("Outside view");
  await page.getByRole("button", { name: "Nereo’s camera" }).waitFor();
  await press("Escape");
  await page.locator('.d-sea[data-mode="idle"]').waitFor();
  assert.equal(await page.locator(":focus > span").first().innerText(), "Dive");
  await page.goto(url + "team");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const menu = page.getByRole("dialog", { name: "Navigation" });
  await tap("Menu");
  await press("Escape");
  assert.equal(await page.locator(":focus").getAttribute("aria-haspopup"), "dialog");
  await tap("Menu");
  await menu.getByRole("link", { name: "The team", exact: true }).tap();
  assert.equal(await page.locator("dialog[open]").count(), 0);
  assert.equal(page.url(), url + "team");
  await tap("Menu");
  await menu.getByRole("link", { name: "Join us" }).tap();
  await page.waitForURL(url + "join");
  await page.locator(".w-tide:not([data-phase])").waitFor({ state: "attached" });
  await page.clock.setFixedTime(new Date("2026-12-22T12:00"));
  await page.reload();
  await page.getByText("The next round is usually in March.", { exact: false }).waitFor();
  await page.clock.setFixedTime(new Date("2027-04-10T12:00"));
  await page.reload();
  await page.getByText("The next round is usually in October.", { exact: false }).waitFor();
  await page.clock.setFixedTime(new Date("2026-10-31T12:00"));
  await page.reload();
  await page.getByText("It’s October, so this is usually the time to apply.").waitFor();
  await tap("Menu");
  await menu.getByRole("link", { name: "Home" }).tap();
  await page.locator(".w-tide[data-rov]:popover-open").waitFor();
  await page.waitForURL(url);
  await page.locator(".w-tide:not([data-phase])").waitFor({ state: "attached" });
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await page.getByRole("link", { name: "Privacy policy" }).tap();
  await page.waitForURL(url + "privacy");
  await page.getByRole("button", { name: "Italiano" }).tap();
  assert.equal(await page.locator("main").getAttribute("lang"), "it");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ["team", "", "drive", "join", "support", "contact", "privacy", "nowhere"]) {
      await page.goto(url + route);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, "/" + route + " " + width);
    }
  }
  assert.deepEqual(errors, []);
  console.log("Home, Drive, Team, Join, Support, Contact, menu, tide, privacy, 404 OK");
} finally {
  await browser.close();
}
