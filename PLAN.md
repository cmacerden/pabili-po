# Pabili Po!

One friend takes everyone's orders on one browser. A list belongs to that browser profile and origin. Anyone with access to it can see the orders. Clearing site data removes them.

## 1. Foundation · complete

- Set up React, TypeScript, Vite, Tailwind and Lucide. Serve fonts and illustrations locally.
- Build a mobile and desktop home page with the sari-sari awning, snack bag, three steps, example receipt, benefits and footer.
- Make both start buttons open creation. The guide must explain how friends use the same device.

## 2. Order organizer · complete

- Require a list name and organizer. Accept a store and local deadline. Make the organizer the first participant.
- Create, reopen and switch between lists. Let friends add names and record, reassign, edit and remove orders with optional notes.
- Show quantities, subtotals, participant totals and a shopping preview. Save each change to localStorage. Surface storage errors without reporting false success.
- Acceptance check — create two lists, change orders, cancel and confirm a deletion, reload and verify totals and isolation. Check desktop, narrow screens and keyboard use.

Verified with `npm test`, `npm run build` and isolated Chrome sessions at 1366, 375 and 320 px. The browser checks covered the acceptance flow, duplicate names, invalid list data and keyboard dismissal. Responsive checks used emulated viewports.

## 3. Shopping and completion · complete

- Group compatible orders into checkable lines, preserving requesters, variants and prices. Save checked state and show progress. Reset affected checks when orders change.
- Confirm what was bought before finishing. Save the completion date and final items. Show “Pabili accomplished! Busog na ang barkada.”
- Show purchased totals by person, copy the expense breakdown with a fallback, and start another run. Keep existing lists readable.
- Acceptance check — refresh mid-shop, finish with one unavailable item, and verify that the sum owed equals the purchased total after reopening.

The shopping list combines orders with matching names, unit prices and notes. A check covers the whole quantity on that line. Adjust quantities or prices in Orders before finishing. Completion locks the receipt. The saved orders and checked groups preserve the split, including participants who owe zero.

## 4. Release polish · complete

- Test every control through completion at phone and desktop sizes, with keyboard, reduced motion, long names, invalid storage and multiple runs.
- Refine one-handed shopping, focus, success feedback and completion motion. Verify a production preview without remote requests.

### Release checks

1. Run `npm test` and `npm run build`. Five Node tests cover money, grouping, edits, storage and partial runs.
2. Start `npm run preview` with a fresh browser profile. Create a list, add friends, and try blank names, duplicate names and invalid quantities. Edit, reassign and delete items. Verify another saved list stays separate.
3. Order the same flavor for two people, plus a different flavor. Check both lines, reload, edit one order and verify only its group resets. Finish with one skipped line. Check the final sum against the two shares. Copy, reload and reopen the receipt.
4. Repeat with every item checked and with clipboard access blocked. Test long names, reduced motion, keyboard dismissal and denied storage writes. Confirm errors leave the previous values intact.

The production shopping flow passed in Chrome at 320, 390, 768, 844 and 1366 px and Firefox at 375 and 1280 px. Checks used emulated touch and viewport sizes. No external application requests were observed. Physical phones and Safari remain unverified. The Windows WebKit build could not start.

## Artwork

Original illustrations made with built-in ImageGen. The reference images informed the style. Optimized files are `public/pasabay.webp` and `public/steps.webp`.

<details>
<summary>Generation prompts</summary>

Use case: illustration-story. Create an original isolated transparent web hero illustration for a joyful Filipino sari-sari store. One large warm caramel brown paper grocery bag with slightly crinkled edges and two looping paper handles, bursting with recognizably Filipino sari-sari store favorites, with a darling small curled up sleeping orange and white puspin cat leaned against the bottom right of the bag. The front of the paper bag has a very big playful forest green hand painted smiley face (two vertical oval eyes and broad curved smile). Fill with a vivid red crinkly bag of corn chips tilted to the left hand lettered "Chippy" in chunky cream type, tall vintage dark cola glass bottle red stripe cap tilted right with script "Cola", bright yellow packet of instant noodles labeled "Pancit Canton", leafy green pechay, long golden bread, blue and white milk carton, all fanning out. A small loose red wrapped candy and a green calamansi on ground left. A few scattered small handdrawn bright gold four-point sparkles and dark green and tomato red joyful emphasis strokes around. Charming bold editorial children's book spot illustration. Thick slightly wonky deep espresso pencil outlines, hand rendered gouache, crayon scribbled crosshatching, screen print grain and warm, saturated vintage packaging colors. Graphic and iconic, simple clean big shapes read well at small size. Slight 3/4 view of bag, see left side and front. Compact roughly square composition fills frame, include entire silhouette and sparkles, subtle scribbled tan contact shadow under the bag and cat only. No backdrop at all, no white sticker border, no UI, no headline, no captions, no other text, no gradients, no 3D or realism.

Use case: illustration-story. A single WIDE landscape transparent sprite sheet, aspect ratio 3:1 containing THREE separate equal-size spot illustrations, each centered in its own equal third. Fully transparent background. Generous space between. No panels or borders. For a cheerful Filipino grocery organizer. Bold simplified vintage children's book illustration, visibly hand colored textured gouache and grainy wax crayon, thick loose dark brown pencil outlines, sunny colors. LEFT third: a slightly tilted ivory paper spiral shopping notepad with three thick green check marks, short scribbled lines and a large golden yellow wooden pencil with red eraser diagonally across its right edge. CENTER third: two overlapping friendly cartoon chat bubbles, one green with three cream dots, the other mango yellow with a single red heart. RIGHT third: a charming miniature Filipino sari-sari shop with a red and cream striped scalloped awning, yellow wall and green countertop, colorful hanging snack packs and soda bottles. Each little drawing has two or three tiny handdrawn emphasis strokes or yellow twinkles beside it, fits fully inside its own third with space. Same height and weight for each. Keep super simple at icon scale, no people, absolutely no text, no words, no labels. No cut off parts. No sticker borders.

</details>
