# Onyx Pristine Co. — Launch Guide

A start-to-finish guide for someone who has never touched code. End-to-end you'll spend about **15 minutes** total.

There are **2 things to do** before the site is live and emailing you bookings:

1. Hook up the booking form so submissions email **OnyxPristineCo@gmail.com**.
2. Publish the site to the internet (free, with a real `.netlify.app` URL).

---

## STEP 1 — Hook Up the Booking Form (Web3Forms)

Web3Forms is a free service that takes website form submissions and emails them to you. No credit card needed.

### 1a. Create the Gmail (skip if it already exists)

If **OnyxPristineCo@gmail.com** is not yet a real Gmail account, go to **gmail.com**, click **Create account**, and sign one up. Bookings will land here.

### 1b. Get your free Web3Forms key

1. Go to **https://web3forms.com**
2. Find the box that says *"Your email address"*. Type **`OnyxPristineCo@gmail.com`** in it.
3. Click **Create Access Key**.
4. They'll send you an email at OnyxPristineCo@gmail.com with a long random string — your **access key**. It looks something like `a1b2c3d4-5678-90ab-cdef-1234567890ab`.
5. Click the **Activate** link in the email. (One-time confirmation.)

### 1c. Paste your key into the site

1. In the project folder, open the file **`js/booking.js`** (any text editor — TextEdit, VS Code, Notepad, even right-click → Open With → TextEdit).
2. Find this line near the top:

   ```js
   const WEB3FORMS_KEY = "REPLACE_WITH_YOUR_WEB3FORMS_ACCESS_KEY";
   ```
3. Replace **`REPLACE_WITH_YOUR_WEB3FORMS_ACCESS_KEY`** with your real key. Keep the quotes. So it ends up like:

   ```js
   const WEB3FORMS_KEY = "a1b2c3d4-5678-90ab-cdef-1234567890ab";
   ```
4. Save the file.

That's it. Until you do this, the form falls back to opening the customer's email app pre-filled — it still works, but Web3Forms is much better.

---

## STEP 2 — Publish the Site (Netlify Drop)

Netlify Drop is a one-screen, no-account, drag-and-drop publisher. Free forever.

1. Go to **https://app.netlify.com/drop**
2. Find the project folder **`onyx-pristine-site`** on your computer (the folder containing `index.html`).
3. **Drag the entire folder** onto the big upload zone on Netlify Drop's page.
4. Wait ~10 seconds. Netlify gives you a live URL like `https://random-words-12345.netlify.app`.
5. **Click the URL.** Your site is live.

### Renaming the URL

You don't have to keep the random words. On the site dashboard:

- Click **Site settings** → **Change site name**
- Type something like `onyxpristineco` → Save
- Your URL becomes `https://onyxpristineco.netlify.app`

### Hooking up a real domain (optional, later)

If you ever buy a domain (e.g. `onyxpristineco.com`):

1. In Netlify: **Domain settings** → **Add custom domain** → type the domain.
2. Follow Netlify's two DNS instructions to paste at your domain registrar (GoDaddy, Namecheap, Squarespace Domains, etc.).
3. Netlify auto-issues a free SSL cert. Done.

---

## How to Test Before Going Live

You don't need to publish to test. Just **double-click `index.html`** in the project folder and it opens in your browser as a local preview.

To test the booking flow:

1. Open `index.html` → Click **Book Now** in the top right.
2. Pick a service → Pick a package → Pick a date and time.
3. Fill in fake client + vehicle info.
4. Click **Confirm Session**.
5. If you've added the Web3Forms key → check OnyxPristineCo@gmail.com inbox. You should have a booking email within a minute.
6. If you haven't added a key yet → your default email app opens with everything pre-filled.

---

## What Gets Emailed To You

Every booking sends an email containing:

- Service + Package + Estimated Price
- Date + Time
- Customer Name, Email, Phone, Preferred Contact Method
- Service Location (full address)
- Vehicle details (year/make/model/color/plate/size/condition) **OR** property details (sqft, surface, stories, last cleaned) **OR** trash can details (count/type/pickup day) — depending on what they booked
- Any notes the customer left

You email or text them back to confirm and finalize price.

---

## Editing the Site Later

Need to change a price, swap a photo, update a phone number? Just open the relevant file in a text editor:

| What you want to change             | File to edit                              |
| ----------------------------------- | ----------------------------------------- |
| Phone number, email, hero copy      | `index.html`                              |
| Detailing prices / packages         | `js/booking.js` (the `PACKAGES` block) + `pages/detailing.html` |
| Headlight prices / packages         | `js/booking.js` + `pages/headlight.html`  |
| Trash can prices / plans            | `js/booking.js` + `pages/trashcan.html`   |
| Pressure washing prices             | `js/booking.js` + `pages/pressurewash.html` |
| About copy                          | `pages/about.html`                        |
| Gallery photos                      | drop images in `images/`, edit `pages/gallery.html` |
| Colors / fonts                      | `css/styles.css` (look for `:root` at the top) |

After editing, **re-drag the folder onto Netlify Drop on the same site** — Netlify's dashboard has a "Drag and drop" zone on each site to push updates. Your site updates in seconds.

---

## Quick Troubleshooting

**"I'm not getting booking emails."**
1. Check you replaced the `WEB3FORMS_KEY` value in `js/booking.js` (not just the line above it).
2. Check OnyxPristineCo@gmail.com **Spam** folder.
3. On Web3Forms dashboard, confirm your account is *Activated* (you clicked the activation link in step 1b).

**"The site looks unstyled / broken."**
You probably uploaded only `index.html` instead of the whole folder. Drag the **folder containing `index.html`**, not the file itself.

**"I want SMS instead of email."**
Add a Twilio account, then ask Claude to wire up an SMS endpoint. Costs about $0.01 per text + $1/mo for a number.

---

## File Map (so you know what's where)

```
onyx-pristine-site/
├── index.html              ← Home page
├── css/styles.css          ← All styling
├── js/script.js            ← Nav hover + tap-open
├── js/booking.js           ← Booking flow + form submission ★ EDIT THIS FOR THE KEY
├── images/
│   ├── logo.png            ← Onyx diamond logo
│   └── flyer.png           ← Brand flyer (unused, kept for reference)
└── pages/
    ├── booking.html        ← Multi-step booking page
    ├── detailing.html      ← Full Car Detailing detail page
    ├── headlight.html      ← Headlight Restoration page
    ├── trashcan.html       ← Trash Can Cleaning page
    ├── pressurewash.html   ← Pressure Washing page
    ├── about.html          ← About page
    └── gallery.html        ← Gallery page
```

That's the whole thing. Welcome online.
