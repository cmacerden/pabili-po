<a id="pabili-po"></a>
<div align="center">
  <img src="./public/readme-banner.svg" alt="Pabili Po! May bibili. May pasabay." width="100%" />
  <p><strong>A Filipino barkada pabili organizer</strong></p>
  <p>
    <a href="#how-it-works">How it works</a> ·
    <a href="#get-started">Get started</a> ·
    <a href="#features">Features</a> ·
    <a href="#under-the-hood">Under the hood</a>
  </p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-246B45?logo=react&logoColor=white" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-246B45?logo=typescript&logoColor=white" />
    <img alt="Vite" src="https://img.shields.io/badge/Vite-F5BD43?logo=vite&logoColor=282B24" />
    <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-246B45?logo=tailwindcss&logoColor=white" />
  </p>
</div>

Organize everyone's pasabay orders, check off purchases at the store, and calculate each friend's share. Everything is saved in the current browser.

<p align="center">
  <img src="./public/pasabay.webp" alt="Hand drawn grocery bag with Filipino snacks and a sleeping orange cat" width="330" />
</p>

## How it works

<p align="center">
  <img src="./public/steps.webp" alt="A checklist, chat bubbles and a sari-sari store" width="360" />
</p>

| Create | Share the device | Pabili! |
| :---: | :---: | :---: |
| **1** | **2** | **3** |
| Start a list and name the organizer. | Pass the device around to record everyone's orders. | Check off purchases and copy the final bill. |

<details>
<summary>See an example expense breakdown</summary>

For a sample run, Juan buys one Pancit Canton for ₱18.50 and one cola for ₱20.50. Bea buys two Pancit Canton for ₱37.00 and one Chippy for ₱25.00.

| Friend | Share |
| --- | ---: |
| Juan | ₱39.00 |
| Bea | ₱62.00 |
| **Final total** | **₱101.00** |

Only checked purchases count toward the final bill.
</details>

## Features

- Create and reopen multiple pabili lists.
- Add participants and add, edit, reassign or delete orders.
- Calculate quantities, subtotals and estimated totals in pesos.
- Group matching items into a shopping checklist with saved progress.
- Finish a run and view each participant's share.
- Copy the expense breakdown to share in your group chat.
- Use the responsive layout on desktop and phones.

## Get started

Install Node.js 24 and npm, then open a terminal in the project folder.

```bash
npm ci
npm run dev
```

Open the local address printed by Vite. Choose **Start a Pabili** to create your first list.

<details>
<summary>Run tests and build for production</summary>

```bash
npm test
npm run build
npm run preview
```

The build is written to `dist/`. Open the preview address printed in the terminal.
</details>

## Under the hood

| Part | Technology |
| --- | --- |
| Interface | React and TypeScript |
| Styling | Tailwind CSS and local styles |
| Icons | Lucide React |
| Development and build | Vite |
| Storage | Browser localStorage |

Lists belong to the browser profile and site address where they were created. Clearing site data removes saved lists. Friends can take turns using the same device.

<div align="center">
  <img src="./public/bag.svg" alt="" width="38" />
  <p><strong>Walang iwanan sa pabili!</strong></p>
  <a href="#pabili-po">Back to top ↑</a>
</div>
