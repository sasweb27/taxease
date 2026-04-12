const { chromium } = require('playwright');
(async () => {
  try {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('http://localhost:3033/#chat');
    console.log("Page loaded");

    await page.waitForSelector('.chat-messages');
    console.log("Chat ready");

    await page.fill('#messageInput', 'i need to calculate my vat return');
    await page.click('#sendBtn');
    console.log("Message sent");

    // Wait for AI response to appear
    await page.waitForTimeout(3000); // just wait explicitly for simplicity

    const content = await page.innerHTML('.chat-messages');
    if (content.includes('VIEW MISSION PLAN')) {
      console.log("SUCCESS: Mission plan details block was found in the UI!");
    } else {
      console.log("FAILURE: Mission plan was not rendered.");
    }
    await browser.close();
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
