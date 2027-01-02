# Inside battles, matching the squad screen (round 5, waiting on the owner's marks)
js/battle28.js, off unless `__battle28` is set (test game only). Pieces the owner can take or leave separately:
1. Lightsaber between the squads; the blades meet where the health left on both sides balances, with % numbers.
2. Metal top bar with six-sided turn portraits. Hidden on phones and on computer screens 900 px tall or less so the whole battle fits.
3. Metal ability keys; the ultimate sits behind a shutter that fills gold as it charges, then opens.
4. Damage preview: a striped bite on the enemy health bars for the chosen move, with a KO tag when it would finish them.
5. Sounds (docs/audio28).
Same speed as the old battle screen at a 10 times slowed computer. Seen at 1280x800, 1280x720, 820x1180, 390x844, 375x667, 844x390.

## Other modes (Jan 2)
- Tutorial: Rex's tip has its own grid row. Upright phones hide the portrait strip and the log while a tip is open, unless the tip is about them. Sideways the tip is row 3 (`css/styles.css`), so the field gives way and Next is always reachable. The squad bonus lessons light up Intel, because the chips live inside it now.
- Live duels: the "N watching" bar never covers a card. Under the cards on phones and tablets, a small box at the left from 1200 px, a slim stack at the right on sideways phones (only React and sound under 740 px).
- Checked at 390x844, 375x667, 844x390, 667x375, 834x1112, 1024x700, 1280x800.
