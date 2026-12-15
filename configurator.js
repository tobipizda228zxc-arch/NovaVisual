/* Nova Visual configurator: the in-game menu, rebuilt for the browser.
   Module names, settings, defaults and ranges match the mod's source (v1.0.0),
   and the exported file uses the same format as .minecraft/config/NovaVisual/config.nova (JSON inside). */
(function () {
  'use strict';

  // ---------------------------------------------------------------- schema
  // b: bool, n: number [min,max,step,suffix], m: mode [options], k: key (GLFW code, -1 = none)
  const B = (name, def, vis) => ({ t: 'b', name, def, vis });
  const N = (name, def, min, max, step, sfx = '', vis) => ({ t: 'n', name, def, min, max, step, sfx, vis });
  const M = (name, def, opts, vis) => ({ t: 'm', name, def, opts, vis });
  const K = (name, def, vis) => ({ t: 'k', name, def, vis });
  const on = key => v => !!v[key];
  const is = (key, val) => v => v[key] === val;

  const bookPrice = name => N(name, 0, 0, 500000, 500, ' coins', on('Enchanted books'));
  const minLvl = (name, def, max, parent) => N(name, def, 1, max, 1, '', on(parent));
  const vmMain = s => Object.assign(s, { vis: is('Hand', 'Main hand') });
  const vmOff = s => Object.assign(s, { vis: is('Hand', 'Off hand') });

  const MODULES = [
    // Combat
    { name: 'FastBow', cat: 'COMBAT', desc: 'Releases the bow automatically after a short charge', s: [N('Charge', 3, 1, 20, 1, ' ticks')] },
    { name: 'ClickPearl', cat: 'COMBAT', desc: 'Middle click throws a pearl from the hotbar', s: [
      M('Trigger', 'Pick block (MMB)', ['Pick block (MMB)', 'Custom key']),
      K('Pearl key', -1, is('Trigger', 'Custom key'))] },
    // Movement
    { name: 'Sprint', cat: 'MOVEMENT', desc: 'Keeps you sprinting while walking forward', s: [] },
    { name: 'AutoWalk', cat: 'MOVEMENT', desc: 'Holds the forward key for you', s: [] },
    { name: 'Parkour', cat: 'MOVEMENT', desc: 'Jumps automatically at the edge of a block', s: [N('Edge distance', 0.001, 0.001, 0.3, 0.001)] },
    // Visual
    { name: 'HUD', cat: 'HUD', on: true, desc: 'Watermark, active module list and coordinates', s: [
      B('Watermark', true), B('FPS', true, on('Watermark')), B('Module list', true), B('Coordinates', true),
      B('Bind list', true), B('Market prices', true), B('Potion effects', true),
      B('Hide vanilla effects', true, on('Potion effects'))] },
    { name: 'Fullbright', cat: 'RENDER', desc: 'See clearly in caves and at night', s: [
      M('Mode', 'Gamma', ['Gamma', 'Night vision']), N('Brightness', 10, 1, 20, 0.5, '', is('Mode', 'Gamma'))] },
    { name: 'Zoom', cat: 'RENDER', on: true, desc: 'Hold a key to zoom in like a spyglass', s: [
      K('Zoom key', 67), N('Factor', 4, 1.5, 10, 0.5, 'x'), B('Smooth', true), B('Cinematic camera', true)] },
    { name: 'Removals', cat: 'RENDER', desc: 'Hides fire, fog, pumpkin, totem pop, boss bar and more', s: [
      B('Hurt camera', true), B('Fire overlay', true), B('Water overlay', false), B('Pumpkin', true), B('Vignette', false),
      B('Bad effects', true), B('Boss bar', false), B('Scoreboard', false), B('Weather', false), B('Fog', false),
      B('Totem animation', true), B('Explosion particles', false), B('Portal overlay', true), B('Powder snow', true),
      B('In-wall overlay', true), B('Camera clip', false)] },
    { name: 'TargetHUD', cat: 'HUD', desc: 'Health card for the entity you are fighting', s: [B('3D model', true)] },
    { name: 'TargetESP', cat: 'RENDER', desc: 'Glowing effects around your target', s: [
      M('Mode', 'Ring', ['Ring', 'Orbit', 'Box', 'Halo']), M('Color', 'Accent', ['Accent', 'Rainbow', 'Health']),
      B('Through walls', true), N('Speed', 1, 0.3, 3, 0.1, 'x'),
      N('Trail', 0.5, 0, 1, 0.05, '', v => v.Mode === 'Ring' || v.Mode === 'Orbit')] },
    { name: 'SwingAnimation', cat: 'RENDER', desc: 'Changes how your hand swings when hitting', s: [
      M('Mode', 'Smooth', ['Vanilla', 'Smooth', 'Slide', 'Swipe', 'Chop', 'Punch', 'Spin']),
      N('Strength', 1, 0.3, 2, 0.05, 'x'), N('Speed', 1, 0.3, 2, 0.05, 'x'), B('No equip dip', true)] },
    { name: 'ViewModel', cat: 'RENDER', desc: 'Position and size of each hand', s: [
      M('Hand', 'Main hand', ['Main hand', 'Off hand']),
      vmMain(N('X', 0, -1, 1, 0.01)), vmMain(N('Y', 0, -1, 1, 0.01)), vmMain(N('Z', 0, -1, 1, 0.01)), vmMain(N('Scale', 1, 0.3, 1.5, 0.01)),
      vmOff(N('X ', 0, -1, 1, 0.01)), vmOff(N('Y ', 0, -1, 1, 0.01)), vmOff(N('Z ', 0, -1, 1, 0.01)), vmOff(N('Scale ', 1, 0.3, 1.5, 0.01))] },
    { name: 'Predictions', cat: 'RENDER', desc: 'Trajectory and landing spot of what you throw or shoot', s: [
      B('Through walls', false), B('Landing marker', true)] },
    { name: 'ItemPhysics', cat: 'RENDER', desc: 'Dropped items lie flat on the ground instead of spinning', s: [B('Blocks stand still', true)] },
    { name: 'CrystalAura', cat: 'COMBAT', desc: 'Places and breaks end crystals at targets (HvH)', s: [
      M('Targets', 'Players', ['Players', 'All']), N('Target range', 10, 4, 16, 0.5, ' blocks'), N('Place range', 4.5, 2, 6, 0.1, ' blocks'),
      N('Break range', 4.5, 2, 6, 0.1, ' blocks'), B('Place', true), B('Break', true), N('Place delay', 1, 0, 10, 1, ' ticks'),
      N('Break delay', 1, 0, 10, 1, ' ticks'), N('Min damage', 6, 0, 20, 0.5), N('Max self damage', 8, 0, 20, 0.5),
      B('Anti suicide', true), B('Auto switch', true), B('Render', true)] },
    { name: 'CrystalOptimizer', cat: 'COMBAT', desc: 'Crystals vanish instantly when you hit them', s: [
      B('Instant break', true), B('Static (no spin/bob)', false), B('Hide base', false), B('Hide beam', false),
      N('Size', 1, 0.2, 2, 0.05, 'x')] },
    { name: 'MotionBlur', cat: 'RENDER', desc: 'Blurs the sides of the screen when you turn the camera', s: [N('Strength', 0.6, 0.1, 1.5, 0.05), N('Samples', 12, 4, 24, 1)] },
    { name: 'Nametags', cat: 'RENDER', desc: 'Bigger player nicknames with health and ping', s: [
      N('Scale', 1.4, 1, 3, 0.1, 'x'), B('Health', true), B('Absorption', true, on('Health')), B('Ping', false)] },
    { name: 'Freelook', cat: 'RENDER', desc: 'Hold a key to look around without turning', s: [
      K('Key', 342), M('Mode', 'Hold', ['Hold', 'Toggle']), B('Third person', true)] },
    { name: 'FPS Boost', cat: 'RENDER', desc: "Skips entities you can't see and cuts particles", s: [
      B('Hide behind walls', true), N('Entity distance', 64, 16, 128, 8, ' blocks'), B('Always draw players', true),
      N('Particles', 100, 10, 100, 10, '%')] },
    { name: 'Crosshair', cat: 'RENDER', desc: 'Your own crosshair: shape, gap, colour, hit marker', s: [
      M('Style', 'Cross', ['Cross', 'Cross + dot', 'Dot', 'Circle', 'T']),
      N('Length', 4, 1, 10, 0.5, '', v => v.Style !== 'Dot' && v.Style !== 'Circle'), N('Gap', 2, 0, 8, 0.5, '', v => v.Style !== 'Dot'),
      N('Thickness', 1, 0.5, 3, 0.5), M('Color', 'White', ['White', 'Accent', 'Green', 'Red', 'Cyan', 'Yellow']),
      B('Outline', true), B('Dynamic', true), B('Hit marker', true), B('Attack cooldown', true)] },
    { name: 'BlockOutline', cat: 'RENDER', desc: 'Coloured outline and fill on the block you look at', s: [
      M('Mode', 'Both', ['Outline', 'Fill', 'Both']), M('Color', 'Accent', ['Accent', 'Rainbow', 'White']),
      N('Width', 2, 0.5, 5, 0.5, 'px', v => v.Mode !== 'Fill'), N('Fill', 20, 5, 70, 5, '%', v => v.Mode !== 'Outline'), B('Smooth', true)] },
    { name: 'JumpCircles', cat: 'RENDER', desc: 'Glowing rings on the ground when you jump', s: [
      M('Color', 'Accent', ['Accent', 'Rainbow', 'White']), N('Size', 1.2, 0.5, 3, 0.1, 'x'), N('Duration', 0.9, 0.3, 2, 0.1, 's'),
      B('On landing', false), B('Other players', false)] },
    { name: 'Trails', cat: 'RENDER', desc: 'Glowing ribbon behind moving players', s: [
      M('Color', 'Accent', ['Accent', 'Rainbow', 'White']), M('Shape', 'Ribbon', ['Ribbon', 'Line']),
      N('Height', 0.8, 0.1, 2, 0.1, ' blocks', is('Shape', 'Ribbon')), N('Length', 1, 0.2, 3, 0.1, 's'), B('Self', true), B('Other players', false)] },
    { name: 'DamageNumbers', cat: 'RENDER', desc: 'Damage pops up as numbers over the hit creature', s: [
      N('Size', 1, 0.5, 2.5, 0.1, 'x'), N('Duration', 1, 0.4, 3, 0.1, 's'), B('Healing', false), B('Self', false)] },
    { name: 'TimeChanger', cat: 'RENDER', desc: 'Your own time of day: sunset, night or any hour', s: [
      M('Time', 'Sunset', ['Morning', 'Day', 'Sunset', 'Night', 'Custom']), N('Hour', 18, 0, 24, 0.25, 'h', is('Time', 'Custom')),
      N('Cycle speed', 0, 0, 20, 1, 'x')] },
    { name: 'HitParticles', cat: 'RENDER', desc: 'Burst of glowing sparks where you hit', s: [
      M('Color', 'Accent', ['Accent', 'Rainbow', 'White', 'Red']), N('Amount', 14, 4, 40, 1), N('Size', 1, 0.5, 2.5, 0.1, 'x'),
      N('Duration', 0.8, 0.3, 2, 0.1, 's'), B('Gravity', true)] },
    { name: 'TotemPops', cat: 'RENDER', desc: 'Counts totems popped by each player', s: [
      B('Chat message', true), B('Count over head', true), B('Flash', true)] },
    { name: 'ItemTags', cat: 'RENDER', desc: 'Name and count over items on the ground', s: [
      N('Range', 16, 4, 48, 2, ' blocks'), N('Size', 1, 0.5, 2, 0.1, 'x'), B('Merge piles', true), B('Rarity colour', true)] },
    { name: 'CameraTweaks', cat: 'RENDER', desc: 'Third-person camera distance and smooth view switch', s: [
      N('Distance', 4, 1, 12, 0.5, ' blocks'), B('Smooth switch', true)] },
    { name: 'HealthBars', cat: 'RENDER', desc: 'Health bars over creatures', s: [
      N('Range', 24, 6, 64, 2, ' blocks'), N('Size', 1, 0.5, 2, 0.1, 'x'), B('Only damaged', true), B('Players', false)] },
    { name: 'BreakIndicator', cat: 'RENDER', desc: 'Block breaking progress around the crosshair', s: [
      M('Mode', 'Both', ['Ring', 'Percent', 'Both'])] },
    { name: 'LowHealth', cat: 'RENDER', desc: 'Red glow at the screen edges when health is low', s: [
      N('Below', 6, 2, 14, 1, ' HP'), N('Intensity', 70, 10, 100, 5, '%'), B('Pulse', true)] },
    { name: 'StaticFOV', cat: 'RENDER', desc: 'No FOV change from sprint, Speed or Slowness', s: [
      B('Keep bow zoom', true)] },
    { name: 'HitColor', cat: 'RENDER', desc: 'Your own colour for the hurt flash', s: [
      M('Color', 'Accent', ['Accent', 'Purple', 'Cyan', 'Green', 'White', 'Orange', 'Red']), N('Opacity', 70, 10, 100, 5, '%')] },
    { name: 'KillEffect', cat: 'RENDER', desc: 'Beam of light and a shock ring on kills', s: [
      M('Style', 'Both', ['Beam', 'Ring', 'Both']), M('Color', 'Accent', ['Accent', 'Rainbow', 'White', 'Red', 'Gold']), B('Sparks', true), B('Mobs too', true)] },
    { name: 'ChinaHat', cat: 'RENDER', desc: 'Glowing cone hat over your head', s: [
      M('Color', 'Rainbow', ['Accent', 'Rainbow', 'White']), N('Size', 0.65, 0.4, 1.2, 0.05), N('Opacity', 45, 10, 90, 5, '%'), B('Spin', true), B('Other players', false)] },
    { name: 'CustomFog', cat: 'RENDER', desc: 'Fog colour and distance', s: [
      M('Color', 'Accent', ['Accent', 'Purple', 'Pink', 'Cyan', 'Orange', 'Rainbow']), N('Tint', 60, 0, 100, 5, '%'), N('Distance', 100, 20, 100, 5, '%')] },
    { name: 'Ambience', cat: 'RENDER', desc: 'Fireflies, snow, embers or stars floating around you', s: [
      M('Mode', 'Fireflies', ['Fireflies', 'Snow', 'Embers', 'Stars']), M('Color', 'Auto', ['Auto', 'Accent', 'Rainbow', 'White']),
      N('Amount', 80, 10, 300, 10), N('Radius', 12, 4, 32, 1, ' blocks')] },
    { name: 'Hitboxes', cat: 'RENDER', desc: 'Thin hitbox outlines with look direction', s: [
      M('Targets', 'Players', ['Players', 'Mobs', 'All']), M('Color', 'Accent', ['Accent', 'Rainbow', 'White', 'Health']),
      N('Range', 32, 8, 64, 4, ' blocks'), B('Look line', true), B('Fill', false)] },
    { name: 'Weather', cat: 'RENDER', desc: 'Client-side clear sky, rain or thunderstorm', s: [
      M('Weather', 'Clear', ['Clear', 'Rain', 'Thunder']), N('Strength', 100, 10, 100, 5, '%')] },
    { name: 'Waypoints', cat: 'RENDER', desc: 'Beams with name and distance for your saved points (.wp)', s: [
      B('Beam', true), N('Label size', 1, 0.5, 2, 0.1, 'x')] },
    { name: 'ProjectileTrails', cat: 'RENDER', desc: 'Glowing streak behind arrows and pearls', s: [
      M('Color', 'Accent', ['Accent', 'Rainbow', 'White']), N('Length', 1.2, 0.3, 3, 0.1, 's'), N('Width', 1, 0.5, 3, 0.1, 'x'), B('Only mine', false)] },
    { name: 'BlockEffects', cat: 'RENDER', desc: 'Animation when you place or break blocks', s: [
      B('On break', true), B('On place', true), M('Color', 'Accent', ['Accent', 'Rainbow', 'White'])] },
    { name: 'BowCharge', cat: 'RENDER', desc: 'Bow and crossbow charge around the crosshair', s: [B('Full text', true)] },
    { name: 'DamageDirection', cat: 'RENDER', desc: 'Arc pointing to where damage came from', s: [
      M('Color', 'Red', ['Red', 'Orange', 'White']), N('Radius', 42, 20, 90, 2), N('Duration', 1.2, 0.4, 3, 0.1, 's')] },
    { name: 'ArmorHUD', cat: 'HUD', desc: 'Armor and held items with durability', s: [
      M('Layout', 'Row', ['Row', 'Column']), M('Durability', 'Percent', ['Percent', 'Value', 'Bar only']), B('Held items', true)] },
    { name: 'Keystrokes', cat: 'HUD', desc: 'Shows the keys and mouse buttons you press, with CPS', s: [
      B('Mouse buttons', true), B('CPS', true), B('Space bar', true)] },
    { name: 'Cooldowns', cat: 'HUD', desc: 'Item cooldowns: pearl, chorus, shield and more', s: [] },
    { name: 'SessionInfo', cat: 'HUD', desc: 'Play time, kills and deaths this session', s: [
      B('Play time', true), B('Kills', true), B('Deaths', true), B('Count mobs', false)] },
    { name: 'Clock', cat: 'HUD', desc: 'Real time and in-game time of day', s: [
      B('Real time', true), B('Seconds', false), B('Game time', true)] },
    { name: 'SpeedGraph', cat: 'HUD', desc: 'Speed in blocks per second with a graph', s: [
      B('Graph', true), B('km/h', false)] },
    { name: 'Compass', cat: 'HUD', desc: 'Heading strip at the top of the screen', s: [B('Degrees', true)] },
    { name: 'ServerInfo', cat: 'HUD', desc: 'Server address, ping and players online', s: [
      B('Address', true), B('Ping', true), B('Players', true)] },
    { name: 'PickupFeed', cat: 'HUD', desc: 'Shows items you pick up', s: [
      N('Duration', 3, 1, 8, 0.5, 's'), N('Max lines', 5, 1, 10, 1)] },
    { name: 'DurabilityAlert', cat: 'HUD', desc: 'Warns when armour or tools are about to break', s: [
      N('Below', 10, 2, 40, 1, '%'), B('Hand items', true)] },
    { name: 'LookAt', cat: 'HUD', desc: 'Shows the block or creature you are looking at', s: [
      B('Blocks', true), B('Creatures', true), B('Position', false)] },
    { name: 'SmoothHotbar', cat: 'HUD', desc: 'Selected slot frame glides smoothly', s: [B('Glow', true)] },
    { name: 'Saturation', cat: 'HUD', desc: 'Hidden saturation over the hunger bar', s: [B('Number', true)] },
    { name: 'Paperdoll', cat: 'HUD', desc: 'Small live model of your character', s: [
      N('Size', 30, 16, 60, 2), B('Background', true), B('Only when moving', false)] },
    { name: 'ComboCounter', cat: 'HUD', desc: 'Combo of hits in a row and your reach', s: [B('Combo', true), B('Reach', true)] },
    { name: 'ElytraHUD', cat: 'HUD', desc: 'Speed, height and elytra durability while gliding', s: [] },
    { name: 'Tablist', cat: 'HUD', desc: 'Restyled player list with heads and ping', s: [B('Ping number', true), B('Heads', true)] },
    { name: 'ItemCounter', cat: 'HUD', desc: 'Counts totems, apples, pearls and more', s: [
      M('Layout', 'Row', ['Row', 'Column']), B('Hide empty', true), B('Totems', true), B('Golden apples', true),
      B('Enchanted apples', true), B('Ender pearls', true), B('Arrows', true), B('End crystals', false),
      B('Obsidian', false), B('XP bottles', false)] },
    // Misc
    { name: 'AutoRespawn', cat: 'PLAYER', desc: 'Respawns right after death', s: [N('Delay', 0, 0, 3, 0.1, 's')] },
    { name: 'DeathCoords', cat: 'PLAYER', on: true, desc: 'Writes where you died into chat', s: [] },
    { name: 'AutoTrader', cat: 'AUTO', desc: 'Buys chosen enchanted books from librarians and stores them', s: [
      B('Select chests', false), B('Clear chests', false, on('Select chests')),
      B('Mending', true), B('Protection', true), minLvl('Protection from', 3, 4, 'Protection'),
      B('Efficiency', true), minLvl('Efficiency from', 4, 5, 'Efficiency'),
      B('Unbreaking', false), minLvl('Unbreaking from', 3, 3, 'Unbreaking'),
      B('Sharpness', false), minLvl('Sharpness from', 5, 5, 'Sharpness'),
      B('Fortune', false), minLvl('Fortune from', 3, 3, 'Fortune'),
      B('Silk Touch', false), B('Looting', false), minLvl('Looting from', 3, 3, 'Looting'),
      B('Feather Falling', false), minLvl('Feather Falling from', 4, 4, 'Feather Falling'),
      B('Power', false), minLvl('Power from', 5, 5, 'Power'),
      N('Max price', 64, 1, 64, 1, ' em'), N('Search radius', 24, 8, 64, 1, 'm'),
      B('Apples (farmers)', true), B('Golden carrots (farmers)', false),
      M('Store loot', 'After each villager', ['After each villager', 'After N items']),
      N('Store after', 16, 1, 256, 1, ' items', is('Store loot', 'After N items')),
      M('When out of stock', 'Wait for restock', ['Wait for restock', 'Turn off']),
      N('Restock time', 300, 30, 1800, 10, 's'), N('Stay in trade', 5, 0, 10, 0.5, 's'),
      N('Click delay', 4, 2, 12, 1, ' ticks'), B('Stop when hurt', true), B('Forget villagers', false),
      B('Buy on /market', false),
      N('Market emeralds', 64, 1, 256, 1, '', on('Buy on /market')), N('Market books', 16, 1, 64, 1, '', on('Buy on /market')),
      N('Max emerald price', 1000, 50, 30000, 50, ' coins', on('Buy on /market')),
      N('Max book price', 500, 50, 30000, 50, ' coins', on('Buy on /market')),
      N('Market spend limit', 100000, 1000, 1000000, 1000, ' coins', on('Buy on /market'))] },
    { name: 'AutoSell', cat: 'AUTO', desc: 'Lists loot on /market just under the cheapest price', s: [
      B('Apples', true), N('Apple min price', 10, 1, 30000, 1, ' coins', on('Apples')),
      B('Golden carrots', false), N('Carrot min price', 50, 1, 30000, 1, ' coins', on('Golden carrots')),
      M('Undercut by', 'Percent', ['Coins', 'Percent']), N('Undercut', 5, 0, 5000, 1), N('Relist after', 30, 5, 240, 5, ' min'),
      B('Enchanted books', false), bookPrice('Mending price'), bookPrice('Protection price'),
      bookPrice('Efficiency price'), bookPrice('Other books price'), N('Click delay', 4, 2, 12, 1, ' ticks')] },
    { name: 'AutoFarm', cat: 'AUTO', desc: 'Beetroot farm with the gardener orb: grow, harvest, replant', s: [
      B('Select points', false), M('Crop', 'Beetroot', ['Beetroot']), N('Farm radius', 6, 2, 16, 1, ' blocks'),
      N('Orb cooldown', 30, 5, 120, 1, 's'), N('Keep seeds', 32, 8, 128, 8), N('Turn speed', 30, 5, 45, 1, '°'),
      N('Click delay', 1, 0, 10, 1, ' ticks'), B('Stop when hurt', true)] },
    { name: 'AutoBrew', cat: 'AUTO', desc: 'Brews potions: crafts and buys the ingredients, stacks with /potion', s: [
      B('Select chests', false), B('Clear chests', false, on('Select chests')),
      ...['Strength', 'Swiftness', 'Fire Resistance', 'Healing', 'Regeneration', 'Night Vision', 'Invisibility',
        'Water Breathing', 'Leaping', 'Slow Falling'].map(k => B(k, k === 'Strength')),
      M('Version', 'Normal', ['Normal', 'Long', 'Strong II']), B('Splash', false), N('Amount of each', 9, 3, 192, 3),
      N('Stands to use', 3, 1, 8, 1), N('Search radius', 16, 8, 48, 1, 'm'), B('Place own stands', true),
      B('Stack with /potion', true), B('Buy on /market', true),
      N('Max price per item', 1500, 10, 30000, 10, ' coins', on('Buy on /market')),
      N('Market spend limit', 100000, 1000, 1000000, 1000, ' coins', on('Buy on /market')),
      N('Click delay', 3, 1, 12, 1, ' ticks'), B('Stop when hurt', true)] },
    { name: 'MarketSniper', cat: 'AUTO', desc: 'Buys items on /market listed below your price (.snipe in chat)', s: [
      N('Check every', 60, 10, 600, 5, 's'), N('Spend limit', 50000, 1000, 1000000, 1000, ' coins'), N('Click delay', 4, 2, 12, 1, ' ticks')] },
    { name: 'ChatFilter', cat: 'PLAYER', desc: 'Hides server ads, stacks repeats, highlights your nick, adds the time', s: [
      B('Hide server ads', true), B('Hide case wins', true), B('Hide duel results', true), B('Stack repeats', true),
      B('Highlight my nick', true), B('Sound on mention', true, on('Highlight my nick')), B('Timestamps', true)] },
    { name: 'Chat+', cat: 'PLAYER', desc: 'Copy button on chat messages and longer history', s: [B('Copy button', true), B('Long history', true)] },
    { name: 'AutoGG', cat: 'PLAYER', desc: 'Says gg in chat after a match', s: [
      M('Message', 'gg', ['gg', 'GG', 'gg wp', 'good game']), N('Delay', 1.5, 0, 5, 0.5, 's')] },
    { name: 'AutoEat', cat: 'AUTO', on: true, desc: 'Eats food from the inventory or buys bread on /market', s: [
      N('Eat below', 14, 4, 19, 1, ' / 20'), B('Buy bread on /market', true),
      N('Bread to buy', 16, 1, 64, 1, '', on('Buy bread on /market')),
      N('Max bread price', 500, 10, 30000, 10, ' coins', on('Buy bread on /market'))] },
    // Client
    { name: 'Menu', cat: 'CLIENT', fixed: true, desc: 'Look of this menu. Open key is in Controls', s: [
      M('Accent', 'Mono', ['Mono', 'Mint', 'Amber', 'Rose']), M('Font', 'Montserrat', ['Montserrat', 'Minecraft']),
      B('Blur background', true), B('Descriptions', true)] },
    { name: 'Notifications', cat: 'HUD', on: true, desc: 'Pop-up when a module is toggled by its bind', s: [N('Duration', 1.5, 0.5, 5, 0.1, 's')] },
  ];
  // every module that can be switched also has a "Bind" key, saved last
  MODULES.forEach(m => { if (!m.fixed) m.s.push(K('Bind', -1)); });

  const CATS = [['COMBAT', 'Combat'], ['MOVEMENT', 'Movement'], ['RENDER', 'Render'], ['HUD', 'HUD'], ['AUTO', 'Auto'], ['PLAYER', 'Player'], ['CLIENT', 'Client']];
  const ACCENTS = { Mint: '#3ddc97', Amber: '#ffb547', Rose: '#ff5c7a', Mono: '#ffffff' };

  // ---------------------------------------------------------------- keys (browser code -> GLFW)
  const GLFW = { Space: 32, Quote: 39, Comma: 44, Minus: 45, Period: 46, Slash: 47, Semicolon: 59, Equal: 61,
    BracketLeft: 91, Backslash: 92, BracketRight: 93, Backquote: 96, Enter: 257, Tab: 258, Backspace: 259,
    Insert: 260, Delete: 261, ArrowRight: 262, ArrowLeft: 263, ArrowDown: 264, ArrowUp: 265, PageUp: 266,
    PageDown: 267, Home: 268, End: 269, CapsLock: 280, ShiftLeft: 340, ControlLeft: 341, AltLeft: 342,
    ShiftRight: 344, ControlRight: 345, AltRight: 346, NumpadDecimal: 330, NumpadDivide: 331, NumpadMultiply: 332,
    NumpadSubtract: 333, NumpadAdd: 334, NumpadEnter: 335 };
  for (let i = 0; i < 26; i++) GLFW['Key' + String.fromCharCode(65 + i)] = 65 + i;
  for (let i = 0; i < 10; i++) { GLFW['Digit' + i] = 48 + i; GLFW['Numpad' + i] = 320 + i; }
  for (let i = 1; i <= 12; i++) GLFW['F' + i] = 289 + i;
  const KEYNAME = {};
  // names as Minecraft shows them in Controls
  const NICE = { Space: 'Space', Quote: "'", Comma: ',', Minus: '-', Period: '.', Slash: '/', Semicolon: ';', Equal: '=',
    BracketLeft: '[', Backslash: '\\', BracketRight: ']', Backquote: '`', Enter: 'Enter', Tab: 'Tab', Backspace: 'Backspace',
    Insert: 'Insert', Delete: 'Delete', ArrowRight: 'Right Arrow', ArrowLeft: 'Left Arrow', ArrowDown: 'Down Arrow',
    ArrowUp: 'Up Arrow', PageUp: 'Page Up', PageDown: 'Page Down', Home: 'Home', End: 'End', CapsLock: 'Caps Lock',
    ShiftLeft: 'Left Shift', ControlLeft: 'Left Control', AltLeft: 'Left Alt', ShiftRight: 'Right Shift',
    ControlRight: 'Right Control', AltRight: 'Right Alt', NumpadDecimal: 'Keypad .', NumpadDivide: 'Keypad /',
    NumpadMultiply: 'Keypad *', NumpadSubtract: 'Keypad -', NumpadAdd: 'Keypad +', NumpadEnter: 'Keypad Enter' };
  Object.entries(GLFW).forEach(([code, v]) => {
    KEYNAME[v] = NICE[code] || code.replace(/^Key|^Digit/, '').replace(/^Numpad(\d)$/, 'Keypad $1');
  });
  const keyName = v => v === -1 || v == null ? 'None' : (KEYNAME[v] || 'Key ' + v);

  // ---------------------------------------------------------------- state
  const STORE = 'novavisual-config-v1';
  let lastHl = null;
  let state, category = 'MOVEMENT', search = '', listening = null, openDrop = null;
  const expanded = new Set();

  function defaults() {
    const st = {};
    MODULES.forEach(m => {
      const v = {};
      m.s.forEach(s => { v[s.name] = s.def; });
      st[m.name] = { enabled: !!m.on, v };
    });
    return st;
  }
  function snap(s, x) {
    x = Number(x);
    if (!isFinite(x)) return s.def;
    x = Math.round(x / s.step) * s.step;
    x = Math.max(s.min, Math.min(s.max, x));
    return +x.toFixed(6);
  }
  function apply(json) {
    const mods = json && json.modules;
    if (!mods || typeof mods !== 'object') throw new Error('no modules');
    if (mods.ClickGUI && !mods.Menu) mods.Menu = mods.ClickGUI;
    MODULES.forEach(m => {
      const o = mods[m.name]; if (!o) return;
      const cur = state[m.name];
      if (typeof o.enabled === 'boolean' && !m.fixed) cur.enabled = o.enabled;
      const set = o.settings || {};
      m.s.forEach(s => {
        if (!(s.name in set)) return;
        const e = set[s.name];
        if (s.t === 'b' && typeof e === 'boolean') cur.v[s.name] = e;
        else if (s.t === 'n' && typeof e === 'number') cur.v[s.name] = snap(s, e);
        else if (s.t === 'm' && s.opts.includes(e)) cur.v[s.name] = e;
        else if (s.t === 'k' && Number.isInteger(e)) cur.v[s.name] = e;
      });
    });
  }
  function exportJson() {
    const modules = {};
    MODULES.forEach(m => {
      const cur = state[m.name], settings = {};
      m.s.forEach(s => { settings[s.name] = cur.v[s.name]; });
      modules[m.name] = { enabled: m.fixed ? false : cur.enabled, settings };
    });
    return JSON.stringify({ modules }, null, 2);
  }
  function save() { try { localStorage.setItem(STORE, exportJson()); } catch (e) {} }
  function load() {
    state = defaults();
    try { const raw = localStorage.getItem(STORE); if (raw) apply(JSON.parse(raw)); } catch (e) {}
  }

  // ---------------------------------------------------------------- render
  const root = document.getElementById('nv');
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function build() {
    root.innerHTML = '';
    const head = h('div', 'nv-head');
    head.append(h('i', 'nv-logo'), h('span', 'nv-title', 'Nova Visual'), h('span', 'nv-ver', '1.21.11'), h('span', 'sp'));
    const hud = h('button', 'nv-pill', 'Edit HUD');
    hud.onclick = () => toast('Эта часть настраивается в игре');
    const sf = h('label', 'nv-pill nv-search'), inp = h('input');
    inp.placeholder = 'Search'; inp.value = search;
    inp.oninput = () => { const was = !!search; search = inp.value; renderMain(was !== !!search); renderSide(); };
    sf.oncontextmenu = e => { e.preventDefault(); inp.value = search = ''; renderMain(); renderSide(); };
    sf.append(inp);
    head.append(hud, sf);

    const side = h('div', 'nv-side'); side.id = 'nvSide';
    const main = h('div', 'nv-main');
    const ttl = h('div', 'nv-ttl'); ttl.id = 'nvTtl';
    const list = h('div', 'nv-list'); list.id = 'nvList';
    main.append(ttl, list);
    const t = h('div', 'nv-toast'); t.id = 'nvToast';
    root.append(head, side, main, t);
    renderSide(); renderMain(); look();
  }

  function look() {
    const menu = state.Menu.v;
    const hex = ACCENTS[menu.Accent] || ACCENTS.Mono;
    root.style.setProperty('--accent', hex);
    root.style.setProperty('--accent-rgb', [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16)).join(','));
    root.classList.toggle('nodesc', !menu.Descriptions);
    root.classList.toggle('mcfont', menu.Font === 'Minecraft');
    root.classList.toggle('mono', menu.Accent === 'Mono');
  }

  function renderSide() {
    const side = document.getElementById('nvSide');
    side.innerHTML = '';
    side.append(h('div', 'cap', 'Categories'));
    CATS.forEach(([id, title]) => {
      const row = h('div', 'nv-cat' + (!search && id === category ? ' sel' : ''), title);
      if (id !== 'CLIENT') {
        const n = MODULES.filter(m => m.cat === id && state[m.name].enabled).length;
        if (n) row.append(h('span', 'cnt', String(n)));
      }
      row.onclick = () => {
        if (id === category && !search) return;
        category = id; search = ''; openDrop = null;
        const inp = document.querySelector('#nv .nv-search input'); if (inp) inp.value = '';
        renderSide(); renderMain(true);
      };
      side.append(row);
    });
    // one highlight that glides to the selected row instead of jumping
    const hl = h('div', 'nv-hl' + (search ? ' off' : ''));
    side.prepend(hl);
    const selRow = side.querySelector('.nv-cat.sel');
    if (selRow) {
      if (lastHl != null) hl.style.transform = 'translateY(' + lastHl + 'px)'; else hl.style.transition = 'none';
      const y = selRow.offsetTop;
      hl.offsetHeight; // apply the old position first so the move is animated
      hl.style.transform = 'translateY(' + y + 'px)';
      lastHl = y;
    }
    const help = h('div', 'nv-help');
    [['LMB', 'toggle'], ['RMB', 'settings']].forEach(([k, t]) => {
      const s = h('span'); s.append(h('b', null, k), document.createTextNode(t)); help.append(s);
    });
    side.append(help);
  }

  function visibleModules() {
    if (!search) return MODULES.filter(m => m.cat === category);
    const q = search.toLowerCase();
    return MODULES.filter(m => m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q));
  }

  function renderMain(animate) {
    const mods = visibleModules();
    const ttl = document.getElementById('nvTtl');
    ttl.innerHTML = '';
    ttl.append(document.createTextNode(search ? 'Search' : CATS.find(c => c[0] === category)[1]),
      h('i', null, mods.length + (mods.length === 1 ? ' module' : ' modules')));
    const list = document.getElementById('nvList');
    const scroll = list.scrollTop;
    list.innerHTML = '';
    if (!mods.length) list.append(h('div', 'nv-empty', 'Nothing matches "' + search + '"'));
    mods.forEach((m, i) => { const c = card(m); if (animate) { c.classList.add('nv-in'); c.style.animationDelay = (i * 28) + 'ms'; } list.append(c); });
    list.scrollTop = animate ? 0 : scroll;
  }

  function card(m) {
    const cur = state[m.name];
    const sets = m.s.filter(s => !s.vis || s.vis(cur.v));
    const c = h('div', 'nv-card' + (cur.enabled ? ' on' : '') + (expanded.has(m.name) && sets.length ? ' exp' : ''));
    const head = h('div', 'nv-ch');
    const nm = h('div', 'nv-nm'); nm.append(h('b', null, m.name), h('small', null, m.desc));
    head.append(nm);
    if (sets.length) {
      const plus = h('span', 'nv-plus');
      plus.onclick = e => { e.stopPropagation(); toggleExp(m); };
      head.append(plus);
    }
    if (!m.fixed) head.append(h('span', 'nv-sw'));
    head.onclick = () => {
      if (!m.fixed) { cur.enabled = !cur.enabled; changed(false); }
      else toggleExp(m);
    };
    head.oncontextmenu = e => { e.preventDefault(); if (sets.length) toggleExp(m); };
    c.append(head);
    if (expanded.has(m.name) && sets.length) {
      const box = h('div', 'nv-set');
      sets.forEach(s => box.append(setting(m, s)));
      c.append(box);
    }
    return c;
  }

  function toggleExp(m) { expanded.has(m.name) ? expanded.delete(m.name) : expanded.add(m.name); openDrop = null; renderMain(); }

  function changed(lookToo) { save(); if (lookToo) look(); renderMain(); renderSide(); }

  function fmt(s, x) {
    const d = s.step >= 1 ? 0 : Math.min(3, Math.max(1, (String(s.step).split('.')[1] || '').length));
    return (d ? x.toFixed(d) : String(Math.round(x))) + s.sfx;
  }

  function setting(m, s) {
    const v = state[m.name].v;
    const row = h('div', 'nv-row');
    row.append(h('span', null, s.name.trim()));
    if (s.t === 'b') {
      row.classList.add('bool');
      row.append(h('span', 'nv-bsw' + (v[s.name] ? ' on' : '')));
      row.onclick = () => { v[s.name] = !v[s.name]; changed(m.name === 'Menu'); };
    } else if (s.t === 'n') {
      row.classList.add('num');
      const val = h('span', 'v', fmt(s, v[s.name]));
      const track = h('div', 'nv-track'), fill = h('div', 'nv-fill'), knob = h('div', 'nv-knob');
      track.append(fill, knob);
      row.append(val, track);
      const paint = () => {
        const p = (v[s.name] - s.min) / (s.max - s.min) * 100;
        fill.style.width = p + '%'; knob.style.left = p + '%'; val.textContent = fmt(s, v[s.name]);
      };
      paint();
      row.onpointerdown = e => {
        e.preventDefault();
        row.classList.add('drag');
        const move = ev => {
          const r = track.getBoundingClientRect();
          v[s.name] = snap(s, s.min + Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * (s.max - s.min));
          paint();
        };
        const up = () => { row.classList.remove('drag'); removeEventListener('pointermove', move); removeEventListener('pointerup', up); changed(false); };
        move(e); addEventListener('pointermove', move); addEventListener('pointerup', up);
      };
    } else if (s.t === 'm') {
      const key = m.name + '/' + s.name, open = openDrop === key;
      const dd = h('div', 'nv-dd' + (open ? ' open' : ''));
      const f = h('div', 'nv-ddf'); f.append(h('span', null, v[s.name]), h('i'));
      dd.append(f);
      row.append(dd);
      row.style.flexWrap = 'wrap';
      f.onclick = () => { openDrop = open ? null : key; renderMain(); };
      if (open) {
        const wrap = h('div', 'nv-optwrap open'), opts = h('div', 'nv-opts');
        s.opts.forEach(o => {
          const it = h('div', 'nv-opt' + (o === v[s.name] ? ' sel' : ''), o);
          it.onclick = () => { v[s.name] = o; openDrop = null; changed(m.name === 'Menu'); };
          opts.append(it);
        });
        wrap.append(opts); row.append(wrap);
      }
    } else if (s.t === 'k') {
      const isL = listening && listening.m === m.name && listening.s === s.name;
      const k = h('div', 'nv-key' + (isL ? ' listen' : v[s.name] === -1 ? ' none' : ''), isL ? 'Press a key…' : keyName(v[s.name]));
      k.onclick = () => { listening = isL ? null : { m: m.name, s: s.name }; renderMain(); };
      k.oncontextmenu = e => { e.preventDefault(); v[s.name] = -1; listening = null; changed(false); };
      row.append(k);
    }
    return row;
  }

  addEventListener('keydown', e => {
    if (!listening) return;
    e.preventDefault();
    const v = state[listening.m].v;
    if (e.code === 'Escape' || e.code === 'Delete' || e.code === 'Backspace') v[listening.s] = -1;
    else if (GLFW[e.code] != null) v[listening.s] = GLFW[e.code];
    else { toast('Эту клавишу игра не поддерживает'); return; }
    listening = null; changed(false);
  });

  let toastTimer;
  function toast(text) {
    const t = document.getElementById('nvToast');
    t.textContent = text; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  // ---------------------------------------------------------------- fit to width
  const stage = document.getElementById('cfgStage'), scaler = document.getElementById('cfgScale');
  function fit() {
    const s = Math.min(1, stage.clientWidth / 940);
    scaler.style.transform = 'translateX(-50%) scale(' + s + ')';
    stage.style.height = 600 * s + 'px';
  }
  addEventListener('resize', fit);

  // ---------------------------------------------------------------- buttons
  document.getElementById('cfgExport').onclick = () => {
    const blob = new Blob([exportJson()], { type: 'application/octet-stream' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'config.nova';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Конфиг скачан: config.nova');
  };
  document.getElementById('cfgFile').onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    file.text().then(text => {
      try { apply(JSON.parse(text)); save(); build(); toast('Конфиг загружен'); }
      catch (err) { toast('Это не конфиг Nova Visual'); }
      e.target.value = '';
    });
  };
  document.getElementById('cfgReset').onclick = () => {
    state = defaults(); expanded.clear(); openDrop = null; save(); build(); toast('Настройки сброшены');
  };

  load();
  build();
  fit();
})();
