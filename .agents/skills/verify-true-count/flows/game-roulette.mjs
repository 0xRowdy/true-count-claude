/* global document -- page.evaluate callbacks run in the browser */
// Roulette table (/games/roulette, frame 1:1058): two full rounds through Bet → Spin → Result →
// Payout with ?seed=, the bet loupe (long-press a number), chips on split lines, the bankroll
// and LAST strip updating, the wheel choice in the rules sheet, and the coach catching the
// American top line (the one bet the engine rates worse than the wheel's own edge).
const visible = (loc) => loc.filter({ visible: true }).first();
const money = (text) => Number(text.replace(/[^0-9.−-]/g, "").replace("−", "-"));

export default async ({ page, url, shot, log, check }) => {
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 390, height: 988 });
  const res = await page.goto(url("/games/roulette?seed=7"), { waitUntil: "networkidle" });
  check(res?.ok(), `/games/roulette served (HTTP ${res?.status()})`);

  const bankrollLabel = () =>
    visible(page.getByLabel(/^Practice bankroll /)).getAttribute("aria-label");
  await visible(page.getByLabel(/^Practice bankroll /)).waitFor();
  const start = money((await bankrollLabel()).replace("Practice bankroll", ""));
  log(`bankroll at start: ${start}`);
  check(start > 40, "a practice bankroll to bet with");
  check(
    await visible(page.getByText("European · single zero · $5–$1,000")).isVisible(),
    "rules subtitle",
  );
  check(await visible(page.getByText("No spins yet")).isVisible(), "empty LAST strip");
  check(
    await visible(
      page.getByText("$5 selected · long-press any number for the bet loupe"),
    ).isVisible(),
    "chip rack caption",
  );

  // Round 1: the design's layout, 17 straight · Red · 2nd dozen = $40.
  const n17 = () => visible(page.getByRole("button", { name: /^17 black/ }));
  // The cells share one description instead of repeating it in all 37 names.
  check(
    (await n17().getAttribute("aria-label")) === "17 black" &&
      /"Bets touching" button/.test(
        await page.evaluate(
          (id) => document.getElementById(id)?.textContent ?? "",
          await n17().getAttribute("aria-describedby"),
        ),
      ),
    "number cells: short name + shared description pointing at the Bets touching button",
  );
  await n17().click();
  await visible(page.getByRole("radio", { name: "$25 chip" })).click();
  await visible(page.getByRole("button", { name: /^RED,/ })).click();
  await visible(page.getByRole("radio", { name: "$5 chip" })).click();
  await visible(page.getByRole("button", { name: /^2nd 12,/ })).click();
  await visible(page.getByRole("button", { name: /^2nd 12,/ })).click();
  check(
    await visible(page.getByText("Total bet $40", { exact: true })).isVisible(),
    "Total bet $40",
  );
  check(
    await visible(page.getByText("17 straight · Red · 2nd dozen", { exact: true })).isVisible(),
    "bet summary line",
  );
  check(
    await visible(page.getByRole("button", { name: /^House edge 2\.7%/ })).isVisible(),
    "house edge pill",
  );

  // The bet loupe: long-press 17.
  await n17().click({ delay: 700 });
  const loupe = visible(page.getByRole("dialog", { name: "Bets touching 17" }));
  await loupe.waitFor();
  check(
    await visible(page.getByText("Tap to add $5 · hold to remove")).isVisible(),
    "loupe subtitle",
  );
  for (const name of [
    /^Straight 17, pays 35 to 1, \$5 bet/,
    /^Split 16 \| 17, pays 17 to 1/,
    /^Street 16 · 17 · 18, pays 11 to 1/,
  ])
    check(await visible(page.getByRole("button", { name })).isVisible(), `loupe option ${name}`);
  await shot("loupe");
  await visible(page.getByRole("button", { name: /^Split 16 \| 17/ })).click();
  check(
    await visible(
      page.getByRole("button", { name: /^Split 16 \| 17, pays 17 to 1, \$5 bet/ }),
    ).isVisible(),
    "split placed from the loupe",
  );
  await visible(page.getByRole("button", { name: "Close bet loupe" })).click();
  check(
    await visible(page.getByText("Total bet $45", { exact: true })).isVisible(),
    "Total bet $45 with the split",
  );
  check(
    await visible(
      page.getByText("17 straight · Red · 2nd dozen · 16 | 17 split", { exact: true }),
    ).isVisible(),
    "summary includes the split",
  );

  const playRound = async (n) => {
    await visible(page.getByRole("button", { name: "Spin", exact: true })).click();
    check(await visible(page.getByText("No more bets")).isVisible(), `round ${n}: spin phase`);
    await visible(page.getByLabel(/^Ball landed on /)).waitFor();
    const label = await visible(page.getByLabel(/^Ball landed on /)).getAttribute("aria-label");
    log(`round ${n}: ${label}`);
    const net = label.endsWith("$0") ? 0 : money(label.split(". ").pop());
    check(
      await visible(page.getByRole("progressbar", { name: /Step 3 of 4: Result/ })).isVisible(),
      `round ${n}: Result step`,
    );
    await shot(`round-${n}-result`);
    await visible(page.getByRole("button", { name: "Pay out" })).click();
    check(
      await visible(page.getByRole("progressbar", { name: /Step 4 of 4: Payout/ })).isVisible(),
      `round ${n}: Payout step`,
    );
    check(await visible(page.getByText(/^Bankroll \$/)).isVisible(), `round ${n}: bankroll line`);
    await shot(`round-${n}-payout`);
    await visible(page.getByRole("button", { name: "Next spin" })).click();
    check(
      await visible(page.getByRole("progressbar", { name: /Step 1 of 4: Bet/ })).isVisible(),
      `round ${n}: back to Bet`,
    );
    return net;
  };

  const net1 = await playRound(1);
  let bank = money((await bankrollLabel()).replace("Practice bankroll", ""));
  check(
    Math.abs(bank - (start + net1)) < 0.001,
    `bankroll ${start} ${net1 >= 0 ? "+" : ""}${net1} = ${bank}`,
  );
  check(
    (await page.getByRole("listitem").filter({ visible: true }).count()) >= 1,
    "LAST strip has the spin",
  );
  check(await visible(page.getByLabel(/^Latest: /)).isVisible(), "latest spin ringed in LAST");

  // Round 2: Rebet.
  await visible(page.getByRole("button", { name: "Rebet" })).click();
  check(
    await visible(page.getByText("Total bet $45", { exact: true })).isVisible(),
    "Rebet restores $45",
  );
  const net2 = await playRound(2);
  const bank2 = money((await bankrollLabel()).replace("Practice bankroll", ""));
  check(
    Math.abs(bank2 - (bank + net2)) < 0.001,
    `bankroll ${bank} ${net2 >= 0 ? "+" : ""}${net2} = ${bank2}`,
  );
  const pills = await page
    .getByLabel("Last spins")
    .filter({ visible: true })
    .first()
    .getByRole("listitem")
    .count();
  check(pills === 2, `LAST strip shows 2 spins (${pills})`);

  // Rules sheet: switch to the American wheel.
  await visible(page.getByRole("button", { name: "Rules and payouts" })).click();
  await visible(page.getByRole("dialog", { name: "Roulette rules and payouts" })).waitFor();
  await visible(page.getByRole("radio", { name: "American" })).click();
  check(await visible(page.getByText("7.89%")).isVisible(), "top line edge in the payout table");
  await shot("rules-american");
  await visible(page.getByRole("button", { name: "Close roulette rules and payouts" })).click();
  check(
    await visible(page.getByText("American · double zero · $5–$1,000")).isVisible(),
    "American wheel subtitle",
  );
  check(
    await visible(page.getByRole("button", { name: /^00 green/ })).isVisible(),
    "00 on the layout",
  );

  // Coach (default "mistakes"): the top line is caught while the bet is on the felt.
  await visible(page.getByRole("button", { name: /^1 red/ })).click({ delay: 700 });
  await visible(page.getByRole("dialog", { name: "Bets touching 1" })).waitFor();
  // An explicit timeout: if the loupe ever stops offering the top line, fail fast, not at 30 s.
  await visible(page.getByRole("button", { name: /^Top line 0 · 00 · 1 · 2 · 3/ })).click({
    timeout: 5000,
  });
  const note = visible(page.getByRole("note", { name: "Coach note: The top line costs 7.89%" }));
  await note.waitFor();
  check(await note.isVisible(), "coach catches the top line");
  await shot("coach-top-line");
  await visible(page.getByRole("button", { name: "Take it back" })).click();
  check(
    await visible(page.getByText("Total bet $0", { exact: true })).isVisible(),
    "Take it back removes the bet",
  );

  // The bankroll survives a reload (progress store).
  await page.reload({ waitUntil: "networkidle" });
  await visible(page.getByLabel(/^Practice bankroll /)).waitFor();
  const reloaded = money((await bankrollLabel()).replace("Practice bankroll", ""));
  check(Math.abs(reloaded - bank2) < 0.001, `bankroll persisted (${reloaded})`);

  // Keyboard only (invariant 7): page.keyboard alone, no pointer, no .focus(), no long-press.
  await page.mouse.move(0, 0);
  const active = () =>
    page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "");
  const tabTo = async (re, key = "Tab", max = 120) => {
    let a = await active();
    for (let i = 0; i < max && !re.test(a); i++) {
      await page.keyboard.press(key);
      a = await active();
    }
    return a;
  };
  check(/^17 black/.test(await tabTo(/^17 black/)), "Tab reaches 17");
  // L opens 17's loupe in place, with focus on its first option.
  await page.keyboard.press("l");
  await visible(page.getByRole("dialog", { name: "Bets touching 17" })).waitFor();
  check(
    /^Straight 17, pays 35 to 1$/.test(await active()),
    `L opens the loupe, focus inside (${await active()})`,
  );
  await page.keyboard.press("Tab");
  check(/^Split 16 \| 17/.test(await active()), `Tab moves to the next option (${await active()})`);
  await page.keyboard.press("Enter");
  check(
    await visible(page.getByText("Total bet $5", { exact: true })).isVisible(),
    "Enter adds the split",
  );
  await page.keyboard.press("Tab");
  check(
    /^Remove \$5 from Split 16 \| 17$/.test(await active()),
    `Tab reaches its Remove button (${await active()})`,
  );
  await page.keyboard.press("Enter");
  check(
    await visible(page.getByText("Total bet $0", { exact: true })).isVisible(),
    "Remove takes it off",
  );
  await page
    .waitForFunction(
      () => /^Split 16 \| 17/.test(document.activeElement?.getAttribute("aria-label") ?? ""),
      null,
      { timeout: 2000 },
    )
    .catch(() => {});
  check(/^Split 16 \| 17/.test(await active()), `focus stays on the option (${await active()})`);
  await tabTo(/^Black, pays 1 to 1/);
  await page.keyboard.press("Enter");
  check(
    await visible(page.getByText("Total bet $5", { exact: true })).isVisible(),
    "outside bets from the loupe too",
  );
  await shot("keyboard-loupe");
  await page.keyboard.press("Escape");
  check(
    (await page.getByRole("dialog", { name: "Bets touching 17" }).count()) === 0,
    "Escape closes the loupe",
  );
  check(/^17 black/.test(await active()), `focus returns to 17 (${await active()})`);
  // The Bets touching button follows the last number pressed, not the last one focused.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter"); // 16: a $5 straight, picks 16
  check(
    await visible(page.getByText("Total bet $10", { exact: true })).isVisible(),
    "Enter bets 16 straight up",
  );
  const button = await tabTo(/^Bets touching /);
  check(button === "Bets touching 16", `tabbing past 17–36 keeps 'Bets touching 16' (${button})`);
  await page.keyboard.press("Enter");
  await visible(page.getByRole("dialog", { name: "Bets touching 16" })).waitFor();
  check(
    /^Straight 16, pays 35 to 1, \$5 bet$/.test(await active()),
    `button opens 16's loupe (${await active()})`,
  );
  await page.keyboard.press("Escape");
  check(
    /^Bets touching 16$/.test(await active()),
    `focus returns to the button (${await active()})`,
  );
  // Shift+Tab walks back through the felt; the button still names 16.
  await tabTo(/^20 black/, "Shift+Tab");
  check(
    await visible(page.getByRole("button", { name: "Bets touching 16", exact: true })).isVisible(),
    "Shift+Tab does not move the button",
  );

  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  check(width <= 390, `no sideways scroll at 390 (${width})`);
  check(errors.length === 0, `no console errors${errors.length ? `: ${errors.join(" | ")}` : ""}`);
};
