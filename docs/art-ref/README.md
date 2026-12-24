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

## Round 7 (Dec 12)
Approved and in the 2.7 test build: Paz Vizsla v2 (`r6-paz.png`) and Kelleran Beq without the head shine (`r6-kel.png`).
Approved: A-wing (`r6-awing.png`), Y-wing (`r6-ywing.png`), the Live Duels line-up, the Coruscant Traffic banner, the Krayt Skull and all guild pictures. The B1 proposals are dropped (the owner is drawing it).
New proposals:
- `r7-necks.png`: necks for Ewok Warrior, Jango Fett, Death Trooper, Boba Fett, Purge Trooper, Scout Trooper, Clone Force 66 Trooper and Fennec Shand (ribbed bodyglove neck plus a collar in the armour colour; furry neck and leather collar for the Ewok).
- `r7-savage.png`: Savage's new eyes. `r7-talzin.png`: Talzin's crown, hands, magick and robe. `r7-fang.png`: Fang Fighter with no moon, a detailed planet and engines fixed to the hull.
- `r7-rotation-fleet.png`: no moons; the Empire (Death Trooper) and base Mandalorian Fighters centred; the Falcon in hyperspace and the Outrider banking over an orange nebula. `r7-rotation-ground.png`: Fennec with her neck.
- `r7-guild-banners.png`: Hoth with peaks, the hangar and ion cannon; Mustafar with lava pouring from caves; stronger Kyber flicker; the Trench Run built on the raid trench art, flying forward; the Endor Ewok village.
- `r7-baylan.png`: Hallway Vader becomes a Darth Vader skin, and Baylan Skoll (new Mythic) becomes the Season 1st-place card.

## Round 8 (Dec 12)
Approved: Purge Trooper, Scout Trooper and Clone Force 66 necks (`r7-necks.png`), the Fang Fighter (`r7-fang.png`) and the Hoth Blizzard banner (`r7-guild-banners.png`).
New proposals:
- `r8-redraws.png`: Ewok Warrior, Jango Fett, Death Trooper, Boba Fett and Fennec Shand redrawn in the slim Han Solo build (body, then neck, then collar, then head, so the neck always grows out of the body). Ewok: round furry body, hide hood, a real spear (stone blade, cord, feather). Jango: no helmet glint, more armour. Boba: his little cape and the braid chain. Fennec: more helmet, rifle and armour detail.
- `r8-savage-talzin.png`: Savage more masculine (square jaw, heavy brow, thick neck). Talzin's headdress sits on her head (skullcap, straps, side panels) and has much more magick.
- `r8-rotation-fleet.png`: Fang Fighter, Mandalorian Fighter (Empire), X-wing, Millennium Falcon, Outrider, Bo-Katan Kryze fighter. `r8-rotation-ground.png`: with the Fennec redraw.
- `r8-guild-banners.png`: Mustafar with castle-like buildings hovering over moving lava; Kyber with a slow ambient glow; the Trench Run rebuilt (dark detailed walls, panels rushing past, three weaving TIEs, green lasers, wall-top cannons); Endor with many more huts.
- `r8-baylan-battle.png`: Baylan Skoll playable in the 2.7 test build.

## Round 9 (Dec 12)
Approved and in the 2.7 test build (`js/art27b.js`): Fennec Shand, Savage Opress, Mother Talzin and the Ewok Warrior (`r8-redraws.png`, `r8-savage-talzin.png`). Also approved: the Ground Arena line-up, the Kyber Caves glow and the Endor village banner.
New proposals:
- `r9-redraws.png`: Jango with arms and vambraces; Death Trooper back to the original helmet with a slimmer body in real Death Trooper armour; Boba back to round 7 with the neck going into his body and a real cape over his left shoulder.
- `r9-rotation-fleet.png`: Bo-Katan's fighter nose-up.
- `r9-guild-banners.png`: Mustafar without the grey building, keeps on rock spires; the Trench Run rebuilt with dense walls and floor, rim turrets, X-wings chased by TIEs.
- `r9-baylan-ultimate.png`: Baylan's new ultimate, Call of the Old Gods. `r9-comms-array.png`: the Comms Array guild upgrade picture.
Skin designs are kept in `docs/skins`.

## Round 10 (Dec 13)
Approved: Jango Fett (`r9-redraws.png`), the Fleet Arena line-up with Bo-Katan upright (`r9-rotation-fleet.png`), the Mustafar Lava and Trench Run banners (`r9-guild-banners.png`). All six picture banners and both arena line-ups are now in the 2.7 test build.
New proposals: `r10-death-trooper.png` (broader, Stormtrooper-pattern armour in black), `r10-boba.png` (no braid chain, far more helmet detail), `r10-luthen-mock.png` (Luthen's Gallery redesign with a skins shelf). Skin drafts are in `docs/skins/r10`.

## Round 11 (Dec 13)
Approved: Death Trooper, the round 10 version (`r10-death-trooper.png`).
New proposals:
- `r11-boba.png`: round 9's body and cape, round 10's rangefinder and cheek plates, side crevices, battle marks (dinks, dents, scrapes, scorch) and a wider ribbed neck. No braid chain.
- `r11-kylo-neck.png`: Kylo's real card with a neck and quilted cowl so the helmet no longer floats.
Source for both: `r11-art-source.js`. Skin round 11 is in `docs/skins/r11`.

## Round 12 (Dec 13)
Approved: Boba Fett (`r11-boba.png`).
New proposals:
- `r12-kylo.png`: Kylo Ren redrawn from scratch: deep hood, chrome brow band and visor, layered cowl, ribbed sleeves, the crossguard saber held two-handed, a painted red backdrop.
- `r12-chewbacca-neck.png`: the normal Chewbacca card with the fur neck from the Hoth skin.
- `r12-grogu-cookie.png` and `r12-grogu-pram.png`: the two new Grogu skins.
Source: `r12-art-source.js` (`Art12`). Skin round 12 is in `docs/skins/r12`.

## Round 13 (Dec 13)
Dropped: the Kylo Ren redraw (`r12-kylo.png`); Kylo keeps his current card for now.
New proposals:
- `r13-chewbacca.png`: Chewbacca's normal card with a broad fur neck blending into his shoulders, on Kashyyyk (wroshyr trees, treehouses, rope bridges), no moon.
- `r13-grogu.png`: Grogu's normal card, slimmer, with a small robed body and a little neck.
- `r13-grogu-cookie.png`, `r13-grogu-pram.png`: the two Grogu skins reworked.
Source: `r13-art-source.js` (`Art13`).

## Round 14 (Dec 13)
- `r14-chewbacca.png`: Chewbacca's normal card with the round 12 neck, on Kashyyyk instead of space.
- `r14-grogu.png`: Grogu's normal card, slim, no hands, in the Razor Crest's hold (riveted walls, hyperspace viewport, cargo, the silver lever ball).
Source: `r14-art-source.js` (`Art14`).

## Round 15 (Dec 13)
Approved: Chewbacca (`r14-chewbacca.png`), Grogu (`r14-grogu.png`), and the Grogu skins (`../skins/r14-grogu-cookie.png`, `../skins/r14-grogu-pram.png`).
In the 2.7 test build (`js/art27b.js`): Boba Fett (Art11.boba4), Death Trooper (Art8.deathTrooper3), Chewbacca and Grogu (Art14).

## Galactic New Year drafts (Dec 23, not approved yet)
`newyear/`: the source for the New Year page's art, round 3. `art.js` the rooftop and scenes, `hubr2.js` its people, `skins2.js` eight party skins (approved: Midnight Padmé, Black Tie Mando, Master of Ceremonies 3PO, Pop Rocket R2), `ogre.js` the Coruscani Ogre raid boss, `map.js` The Drop, `items2.js` frames, card backs, pictures, badge and banners, `frame.js` the Victory frame, `fwsim.js` the moving fireworks. `boss.js` holds the three bosses that were turned down.

## Dec 24: Jar Jar Binks rework
- `jarjar-v2-sheet.png`: the new portrait, the Gungan battle wagon with its falumpaset, and the "Meesa Sorry" badge. Code: `js/jarjar27.js` (test game until approved).
