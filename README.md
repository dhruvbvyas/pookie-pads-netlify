# Pookie Pads on Netlify (Azalea Hygiene)

The same website as the Render version, built for Netlify so it opens instantly (no "Welcome to Render" wait).

- `public/`: the pages, photos and video. Netlify serves these straight from its worldwide network.
- `netlify/functions/api.mjs`: orders, UPI and Razorpay payments, order SMS, emails and the Pookie club. Same logic as `server.js` on Render.
- `netlify.toml`: tells Netlify where everything is. No build command is needed.
- Orders waiting for a UPI transaction ID are kept in Netlify Blobs (Netlify's built-in storage). Every finished order still goes to your Google Sheet.

The Render site keeps working as before. Both sites can use the same Google Sheet.

## Put it online (one time)

### 1. Upload to a new GitHub repository
1. On github.com, click **+** (top right) → **New repository**.
2. Name it `pookie-pads-netlify`, choose **Private**, and click **Create repository**.
3. Click **uploading an existing file**, then drag in **everything inside this folder** (the `public` and `netlify` folders and all the files). Don't upload a `node_modules` folder if you ever see one.
4. Click **Commit changes**.

### 2. Connect it to Netlify
1. Go to **app.netlify.com** and sign up with **GitHub**.
2. Click **Add new project** (or "Add new site") → **Import an existing project** → **GitHub**, and allow Netlify to see the `pookie-pads-netlify` repository.
3. Pick the repository. Netlify reads the settings from `netlify.toml`, so leave the build command empty and click **Deploy**.
4. After about a minute the site is live at an address like `random-name-123.netlify.app`.
5. To get a nicer address: **Project configuration** → **Change project name** → type `pookie-pads` (if it's free, the site becomes `pookie-pads.netlify.app`).

### 3. Copy your settings from Render
In Render, open your service → **Environment** and copy each value. In Netlify, open **Project configuration** → **Environment variables** → **Add a variable**, and add the same name and value:

| Name | What it is | Needed? |
| --- | --- | --- |
| `ORDER_SHEET_URL` | Your Google Apps Script web app address | Yes, for orders in the sheet and emails |
| `ORDER_SHEET_SECRET` | The password in your Apps Script | Yes, same value as in Render |
| `UPI_ID`, `UPI_NAME` | Only if you set them in Render (otherwise catalog.json is used) | Optional |
| `FAST2SMS_API_KEY` | Order SMS to customers | Optional |
| `BREVO_API_KEY`, `EMAIL_FROM`, `EMAIL_FROM_NAME`, `ORDER_EMAIL_TO` | Only if you use Brevo for emails | Optional |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | "Pay online" with Razorpay | When Razorpay is approved |

Type the secret values yourself. Never send them in a chat or put them in a file in GitHub.

Then go to **Deploys** → **Trigger deploy** → **Deploy project**. New settings only take effect after a new deploy.

### 4. Check it works
1. Open your Netlify address. Pages should open instantly.
2. Join the **Pookie club** with your own email. A new row should appear in the "Pookie Club" tab of your Google Sheet, and the welcome email should arrive.
3. If that works, orders will reach the **Orders** tab the same way.

## Changing things later
- Prices or products: edit `catalog.json` on GitHub. Netlify redeploys by itself in about a minute.
- Pages, photos, styles: replace the files in `public/` on GitHub.
- If you change a file on the Render site, upload the same file here too, so both sites stay the same.

## Test on a computer
`node local-test.mjs`, then open http://localhost:8888. Orders are kept in memory and SMS/emails are printed in the terminal.
