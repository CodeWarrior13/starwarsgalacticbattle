# Art reference renders

Saved renders of approved or in-progress art, kept so we can go back to a known-good version.

## Kom'rk-class fighter
- `komrk-v1-top.png`, `komrk-v1-card.png`: version 1, the top-down drawing traced from the size chart (approved Dec 11; the fallback). Code: `komrkTop` in `js/raids27-art.js`, also `Raid27Art.komrk.v1`.
- `komrk-v2-sheet.png`, `komrk-v2-card.png`: version 2, more detail, with top, side and landed (wings up) views. Code: `komrk2`, `komrk2Side`, `komrk2Landed`, also `Raid27Art.komrk.top / side / landed`.
- `komrk-v3-sheet.png`, `komrk-v3-card.png`: version 3 (Dec 11), more detail plus a head-on rolling view (`Raid27Art_komrkHead`), dark board.

## Malevolence (approved Dec 11)
- `malevolence-approved-fleet.png`, `malevolence-approved-card.png`. Code: `malev6` in `js/raids27-art.js`.

## Droids (proposals, traced from the owner's reference photos)
- `b1-v1-sheet.png`: B1 battle droid, front / side / action (E-5 blaster). Code: `b1Front`, `b1Side`, `e5`.
- `b2-v1-sheet.png`: B2 super battle droid, front / side / action (wrist blasters). Code: `b2Front`, `b2Side`.
- `gonk-v1-card.png`: GNK "Gonk" power droid, experimental card. Code: `gonk`, `CARD.r27_gonk`.

## Dec 11, round 11
- `komrk-approved-sheet.png`, `komrk-approved-card.png`: the Kom'rk APPROVED (version 3). It now flies in both Death Watch scenes in place of the Gauntlet.
- `b1-v2-portrait.png`: B1, detailed front upper-body portrait (`CARD.r27_b1`). Replaces the full-body sheet the owner rejected (`b1-v1-sheet.png`, kept for reference only).
- `b2-v2-portrait.png`: B2, detailed front upper-body portrait (`CARD.r27_b2`).
- `bib-v3-card.png`: Bib Fortuna with smoother head-tails.

## Dec 11, round 12
- `b1-v3-portrait.png`: B1 rebuilt from scratch, three-quarter view traced from the owner's photo (`CARD.r27_b1`). The front-facing `b1-v2-portrait.png` was rejected.
- `b2-v3-portrait.png`: B2 with the sensor dot on top of the head removed.
- `gonk-v2-card.png`: Gonk with more detail and a workshop background.
- `bib-v4-card.png`: Bib with both head-tails leaving the back of the skull at the same height.
- `komrk-approved-card.png`: updated with a detailed Concordia moon.

## Dec 11, round 13
- `gonk-approved-card.png`: Gonk APPROVED (`CARD.r27_gonk`, `gonk2`).
- `bib-approved-card.png`: Bib Fortuna APPROVED (`CARD.r27_bib`).
- `b1-v4-portrait.png`: B1 front view looking at the viewer, on Coruscant (`CARD.r27_b1`). Replaces the three-quarter `b1-v3`.
- `b2-v4-portrait.png`: B2 with the full detail pass (shading, bevels, vents, rivets, rim light).

## Dec 12
- `b2-27-ingame.png`: B2 APPROVED. It goes into the game as the B2 Super Battle Droid's card art when 2.7 goes live (`js/art27.js`, loaded only when 2.7 is on), with the droid foundry behind it.
- B1: on hold (owner: don't touch it for now). Latest is `b1-v4-portrait.png`.

## Dec 12, Mandalorian Fighter liveries (proposal)
- `mando-fighter-liveries-v1.png`: the approved Kom'rk-class model as the "Mandalorian Fighter" card, in four liveries, each with its owner's crest on both wings (`Raid27Art.komrk.liv(id, x, y, s, angle)`, palettes and crests in `KLIV` / `kCrest` in `js/raids27-art.js`):
  - `mando`: Mandalorian Fighter, the card's base look (sand hull, orange bands, Mythosaur crest).
  - `deathwatch`: Death Watch, the blue version approved earlier (skin).
  - `bokatan`: Bo-Katan Kryze (white hull, teal bands, owl crest) (skin).
  - `deathtrooper`: Death Trooper Squadron (black hull, crimson bands, Imperial crest) (skin).
- `mando-fighter-liveries-v2.png`: crests moved into the open panel at the back of each wing (`kDecals`, 24.2/60.2, 66.4) and redrawn in full detail with a riveted rim and a dark plate (`kCrest`, `kRing`): Mythosaur skull with three horns, Death Watch sigil, Kryze owl, Imperial cog. Death Watch and owl crests brightened for contrast.
- Dec 12: Mythosaur, Death Watch and Imperial crests APPROVED (owner). `mando-fighter-crests-v3.png` / `-liveries-v3.png`: the Kryze owl redrawn as a heraldic owl (swept brows, slit eyes, hooked beak, feather blades) after the round-eyed v2 owl was rejected.
- `varka-v2-proposal.png`: Varka (Varka's Forge) with a bodyglove neck seal, beskar gorget, riveted chest plate with a Mythosaur sigil, pauldron trim and a utility belt (`Raid27Art.varka2`, built on `HNArt.varka`). Waiting for the owner's OK.
- `varka-v3-proposal.png`: Varka redrawn (owner: v2 neck, armour, antenna, hammer and the glow around the helmet all needed fixing): short bodyglove neck with collar, helmet sized to the shoulders, fitted cuirass with crimson trim and sigil, layered pauldrons, rangefinder hinged on the ear cap, squared forging hammer, no halo (`Raid27Art.varka2`).

## Round 5 proposals (Dec 12)
- `varka-v4-proposal.png`: Varka with a shorter neck and cleaner armour (two pectoral plates, split ab plate, one rounded pauldron each side). Hammer unchanged.
- `r5-paz.png`: Paz Vizsla (Live Duels picture) with a neck and collar, and no glowing spire behind his head. In the 2.7 test build.
- `r5-b1.png`: the in-game B1 finished: real ribbed B1 neck on a collar ring, backpack with antenna, hands with three fingers and a thumb. The older B1 proposal is dropped.
- `r5-clone.png`: Clone Trooper with a bodyglove neck between helmet and chest plate, more armour detail.
- `r5-savage.png`: Savage Opress with the Maul retouch (shaped head, tattoos, crown of horns, armour).
- `r5-talzin.png`: Mother Talzin rework: headdress fan, long neck, high-collared robe, Nightsister markings, green magick.
- `r5-awing.png`, `r5-ywing.png`: A-wing and Y-wing with more detail, colour and engine glow.
- `r5-guild-banners.png`, `r5-guild-pictures.png`: six new guild banners and six new guild pictures.

## Round 6 (Dec 12)
Approved and in the 2.7 test build: `varka-v4-proposal.png` (Varka v4) and `r5-clone.png` (Clone Trooper with a neck).
Approved guild pictures: Wampa Claw, Loth-wolf, Purrgil, Porg, Kyber Crystal (`r5-guild-pictures.png`).
New proposals:
- `r6-paz.png`: Paz with a proper jetpack (two rockets with domed tops) and a Mythosaur crest on his left pauldron.
- `r6-kel.png`: Kelleran Beq without the shine over his head.
- `r6-b1.png`: calmer B1, built on the game's B1: solid body, thin ribbed neck on a collar, backpack antenna, a hand on the blaster.
- `r6-savage.png`: softer Savage: no fangs, glowing orb eyes, simple tattoo bands, clean tunic.
- `r6-awing.png`: A-wing redrawn from scratch over a ringed planet, big rear engine pods, classic red stripes.
- `r6-ywing.png`: Y-wing without the loose pipes or the prongs over the cockpit.
- `r6-fang.png`: the Fleet Arena ship is the Fang Fighter (Mandalorian Fang fighter from Rebels, The Mandalorian and Ahsoka), redrawn in white with Clan orange.
- `r6-krayt.png`: Krayt dragon skull guild picture, redone.
- `r6-guild-banners.png`: the six banners with more detail; they animate (snow, speeders, lava, flickering crystals and fireflies, laser fire, traffic).
- `r6-rotation-*.png`: arena tile line-ups. Ground: Pre Vizsla, Dark Trooper, Hallway Vader, Fennec, Darth Maul, Grievous. Fleet: Fang Fighter, Mandalorian Fighter (Bo-Katan and base), Millennium Falcon, Outrider, X-wing. Live Duels: Paz, Kelleran Beq, Bossk, Cara Dune, Ahsoka, Yoda.
