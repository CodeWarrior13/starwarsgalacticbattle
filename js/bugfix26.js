// Bug report status, shipped with each Content update (see js/bugs26.js).
// b: { CODE: [status, 'Short name', first reporter, 'reason', difficulty] }   difficulty: 'e' easy, 'm' medium, 'h' hard, 'i' impossible (pays 1,000 / 1,000 / 2,500 / 5,000)
//   status: 'l' looking into it, 'f' fixed, 'n' not a bug. First reporter: 1 pays the thank-you credits.
window.BugFix = {
  b: {
    SGDTG3TR: ['f', 'Gallery and search black screen', 1, "Fixed: Luthen's Gallery and player search open normally again. The search box was picking up the look of the new Galaxy map and covering the screen in black.", 'e'],
    '8TGCSYMU': ['f', 'Gallery and search black screen', 0, "Fixed: Luthen's Gallery and player search open normally again. The search box was picking up the look of the new Galaxy map and covering the screen in black.", 'e'],
    '8JAZ8376': ['f', 'Hold to train stops or kicks you out', 1, 'Fixed: your thumb can drift a little while you hold Train without stopping it or turning the page, and a shorter press always trains one level.', 'm'],
    DUCTMBVL: ['f', 'Guild chat + menu overlapping', 1, 'Fixed: guild chat fits upright phones again, and the + menu (poll, announcement, promote, event, guild call) stays fully on screen between the top bar and the message box.', 'e'],
    ATX2997X: ['n', 'Arena freeze report', 0, 'The game sent this one by itself. Ranked battles were closed for the break between seasons, so tapping Attack only showed a message, and the check mistook that for a freeze. It no longer does.', 'e'],
    SX2VCQFG: ['f', 'Guild screen freeze', 1, 'Fixed: guilds with a busy chat no longer lock up the screen when you switch between Overview and Chat. The game sent this report by itself when it stopped responding.', 'm'],
    '5BCXKAH6': ['f', 'Bendu missing after every boss', 1, 'Fixed: beat every boss and the Bendu joins your collection. If you already did, he arrives the next time you open the game.', 'm'],
    '5DHLQW36': ['f', 'Boss rewards not opening', 1, 'Fixed: the Holocron from an optional boss and the last boss\'s Mythic spin open right after the results screen again. Any that got stuck open the next time you launch the game.', 'm'],
    '576Z4C8F': ['f', 'Badge scenes won\'t replay', 1, 'Fixed: Watch again on a badge plays its scene right away, including Liberator of the Galaxy.', 'e'],
    MGCUADCL: ['n', 'Raid freeze report', 0, 'The game sent this one by itself when it closed during a raid battle. Raids start and run fine in our tests, and the check no longer mistakes a battle for a freeze.', 'e'],
    P4QUFMTX: ['f', 'Laggy boss battles', 1, 'Fixed: boss battles run much smoother on phones (the turn chips are light pictures now and the battle does less work every frame).', 'm'],
    C9MN4TLW: ['f', 'Skin missing in ultimate', 1, 'Fixed: your card skin now shows in the ultimate scene too.', 'e'],
    BF6MYUAN: ['f', 'Stray } on Continue button', 1, 'Fixed: the Continue button label no longer gets an extra } added.'],
    NQW6F8BE: ['f', 'Suggestion box does nothing', 1, 'Fixed: tapping Suggestion box opens it again.'],
    ACSUCH48: ['f', 'Black Market error message', 1, 'Fixed: opening the Black Market no longer shows an error.'],
    FYXY83K9: ['f', 'Red wrapping paper back shows black', 1, 'Fixed: Snow Day card backs show their real red and green paper in Try it on and when you open crates.'],
    LRU7H476: ['f', 'Faceless Maul in Dark Loom pose', 1, 'Fixed: Darth Maul has his face again in the Dark Loom MVP pose.'],
    TJX5GYPX: ['f', 'Ornament Shot shows as a still picture', 1, 'Fixed: Luthen\'s stall and Try it on now show the Ornament Shot as a real shot, and Cosmetics shows its bauble.'],
    '5ADECJPP': ['f', 'Card backs squashed on PC', 1, 'Fixed: card back tiles in Cosmetics keep their full size on PC, so names and progress bars are no longer cut off.'],
    QJTA778D: ['f', 'Wrapping paper backs show no design', 1, 'Fixed: Snow Day card backs now always get their wrapping paper art, even when the game loads them in a different order.'],
    '256CQR94': ['f', 'Poll button where Send should be', 1, 'Fixed: in guild chat the poll button sits left of the message box and Send stays on the right.'],
    GNGCHK3L: ['f', 'Ultimates showing the wrong animation', 1, 'Fixed: the Bendu and Gamorrean Guard ultimates now play an attack on the enemy instead of a shield on their own team.'],
    LNV3U27K: ['f', 'Cards seem to lose turns without a stun', 1, 'Fixed: cards only lose a turn when stunned, but Turn Meter drains (like Snowtroopers and sandstorms) pushed cards back with no message. Now a pop shows every Turn Meter push and drain.'],
    WCNM7GF5: ['f', 'Card walkout hidden behind the crate', 1, 'Fixed: when a crate was opened from a pop-up, the card walkout played behind the crate window, so the art seemed to blend into the background. The walkout now always plays in front.'],
    F5MU4HM6: ['f', 'Friends pop-up squashed on phones', 1, 'Fixed: the Friends pop-up now has room to breathe on phones, with each group labelled and bigger text and buttons for modes, Best of 3 and friend rows.'],
    '5WRXUNYF': ['f', 'Two of the same card in a squad', 1, 'Fixed: the Dark Trooper could fill two slots in a HoloNet squad because he is in both your main and HoloNet collections. A card now only ever takes one slot.'],
  },
};
