// node scripts/gen-icons.mjs <vanilla/textures>   (仅重新绘制图集时需要 pngjs)
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { PNG } from 'pngjs'
import { icons, columns, rows } from '../lib/icons.js'

const vanilla = process.argv[2]
if (!vanilla) throw new Error('请提供 vanilla/textures 目录')
const save = (name, png) => writeFileSync(new URL('../' + name, import.meta.url), PNG.sync.write(png))
const load = (name) => PNG.sync.read(readFileSync(join(vanilla, name + '.png')))
const blank = (width = 16, height = width) => new PNG({ width, height })
const ink = {
  k: '22202b',
  n: '193251',
  w: 'ffffff',
  i: 'e2efff',
  s: 'a3b5d5',
  d: '59677e',
  a: '99f9ff',
  c: '49d9ed',
  b: '2693e1',
  u: '2757a2',
  l: 'b0f364',
  g: '56bb37',
  f: '287733',
  y: 'fff58a',
  o: 'ffc338',
  m: 'c57627',
  t: '854326',
  h: '4b291e',
  p: 'ffc2ac',
  r: 'ff6456',
  z: 'ba3532',
  v: 'aa79ee',
  q: '6240a4',
}
function put(im, x, y, value) {
  if (x < 0 || x >= im.width || y < 0 || y >= im.height) return
  const color = typeof value === 'number' ? value : parseInt(ink[value] + 'ff', 16)
  im.data.writeUInt32BE(color, 4 * (y * im.width + x))
}
function get(im, x, y) {
  return x < 0 || x >= im.width || y < 0 || y >= im.height ? 0 : im.data.readUInt32BE(4 * (y * im.width + x))
}
function rect(im, x, y, w, h, color) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(im, i, j, color)
}
function paste(dst, src, x = 0, y = 0, width = src.width, height = src.height) {
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      const pixel = get(
        src,
        Math.floor(((i + 0.5) * src.width) / width),
        Math.floor(((j + 0.5) * src.height) / height),
      )
      if (pixel & 255) put(dst, x + i, y + j, pixel)
    }
  return dst
}
function outline(src, edge = 'k') {
  const out = blank(src.width, src.height)
  for (let y = 0; y < src.height; y++)
    for (let x = 0; x < src.width; x++) {
      if (get(src, x, y) & 255) continue
      if (
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([i, j]) => get(src, x + i, y + j) & 255)
      )
        put(out, x, y, edge)
    }
  return paste(out, src)
}
function stamp(im, pattern, x, y) {
  pattern.split('/').forEach((row, j) =>
    [...row].forEach((key, i) => {
      if (key !== '.') {
        if (!ink[key]) throw Error(key)
        put(im, x + i, y + j, key)
      }
    }),
  )
  return im
}
function draw(pattern, edge = 'k') {
  const lines = pattern.split('/')
  const x = Math.floor((16 - Math.max(...lines.map((l) => l.length))) / 2)
  const y = Math.floor((16 - lines.length) / 2)
  const im = stamp(blank(), pattern, x, y)
  return edge ? outline(im, edge) : im
}
function turn(src, steps = 1) {
  let im = src
  while (steps--) {
    const next = blank()
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) put(next, 15 - y, x, get(im, x, y))
    im = next
  }
  return im
}
const tile = {}
function vanillaIcon(key, path, w, h) {
  const src = load(path)
  w ??= src.width
  h ??= src.height
  tile[key] = paste(blank(), src, Math.floor((16 - w) / 2), Math.floor((16 - h) / 2), w, h)
}
for (const [key, source] of Object.entries({
  search: 'magnifyingGlass',
  settings: 'icon_setting',
  copy: 'copy',
  trash: 'icon_trash',
  warning: 'WarningGlyph_small',
  clock: 'timer',
  users: 'FriendsIcon',
  user: 'sidebar_icons/profile_screen_icon',
  plugins: 'sidebar_icons/addon',
  sparkle: 'sidebar_icons/star',
  data: 'sidebar_icons/my_content',
  plugin: 'icon_crafting',
}))
  vanillaIcon(key, 'ui/' + source)
for (const [key, source] of Object.entries({
  plan: 'book_writable',
  skill: 'book_enchanted',
  compass: 'compass_item',
  gauge: 'clock_item',
  insert: 'paper',
  wrench: 'iron_pickaxe',
  eye: 'ender_eye',
  enhance: 'experience_bottle',
}))
  vanillaIcon(key, 'items/' + source)
vanillaIcon('globe', 'ui/worldsIcon', 16, 16)
vanillaIcon('refresh', 'ui/refresh_light', 15, 16)
vanillaIcon('think', 'ui/infobulb', 12, 15)
vanillaIcon('agent', 'ui/icon_agent', 10, 14)
tile.agent = outline(tile.agent)
tile.eyeOff = paste(blank(), tile.eye)
function slash(im) {
  for (let i = 2; i < 14; i++) {
    put(im, i, i - 1, 'k')
    put(im, i, i, 'r')
    put(im, i, i + 1, 'z')
  }
}
slash(tile.eyeOff)
const patterns = {
  newChat:
    'wwwwwwwwwwwwww/wiiiiilliiiiis/wiiiiiggiiiiis/wiiiiiggiiiiis/wiiiggggggiiis/wiiiggggggiiis/wiiiiiggiiiiis/wiiiiiffiiiiis/wiiiiiiiiiiiis/wissssssssssss/.iiis/.is',
  chat: 'wwwwwwwwwwwwww/wiiiiiiiiiiiis/wiiiiiiiiiiiis/wiiddddddddiis/wiiiiiiiiiiiis/wiidddddiiiiis/wiiiiiiiiiiiis/wsssssssssssss/.iiis/.is',
  inspect:
    '........aa/...w....acw/..wi...ac.wi/.wi....ac..wi/wi....ac....wi/is....ac....is/.is..ac....is/..is.ac...is/...sac....s/....bu',
  more: 'www..www..www/wii..wii..wii/iss..iss..iss',
  plus: '.....ww/.....wi/.....wi/.....wi/.....wi/wwwwwiiwwwww/wiiiiiiiiiis/.....is/.....is/.....is/.....is/.....ss',
  minus: 'wwwwwwwwwwww/iiiiiiiiiiis',
  check: '...........ll/..........llg/.........llg/........llg/.......llg/ll....llg/lgl..llg/.lggllg/..lggg/...gg',
  right: 'wwi/.wwi/..wwi/...wwi/....wi/...iis/..iis/.iis/iis',
  triangle: 'w/wi/wii/wiii/wiiii/wiiiis/wiiii/wiii/wii/wi/s',
  close:
    'ww.......ww/wwi.....wii/.wwi...wii/..wwi.wii/...wwiii/....iii/...wiiis/..wii.iis/.wii...iis/wii.....iis/ii.......ss',
  branch:
    '..www.....www/..wcb.....wcb/..cbu.....cbu/...i.......i/...ii.....ii/....iiiiiii/.......i/.......i/......www/......wcb/......cbu',
  share:
    '......aaaaaa/........accb/.......accb/...ww.accbb/..wi.accb.b/.wi.accb..b/wi.accb/wi.cbb/wi.......ii/wi.......is/wiiiiiiiiis/issssssssss',
  external:
    '....wwwwwwww/....iiiiiiii/........wiis/.......wiiis/......wii.is/.....wii..is/....wii...is/...wii....ss/..wii/.wii/wii/is',
  edit: '..........prr/.........prrz/........wiiz/.......oymi/......oymt/.....oymt/....oymt/...oymt/..oymt/.ipmt/.ipt/kk',
  link: '.......wwww/......wi..wi/.....wi....is/.....is....is/......s.wi.is/..www..wi.is/.wi...wi..s/wi...wi..sss/is..ws....is/is.......is/.is.....is/..sssssss',
  plane:
    '............ww/.........wwiis/......wwiiiis/...wwiiiiaaib/wwiiiiaaabis/.iiiaaabiiib/...abbiiiis/...abiiiis/...ab.siib/...bu..ss/...u',
  stop: 'wwwwwwwwww/wiiiiiiiis/wiiiiiiiis/wiiiiiiiis/wiiiiiiiis/wiiiiiiiis/wiiiiiiiis/wiiiiiiiis/wiiiiiiiis/isssssssss',
  clip: '.....wwww/...wwi..wi/..wi.....is/.wi..ww..is/wi..wiis.is/wi.is.is.is/wi.is.is.is/wi.is.is.is/wi.is.is.is/wi..sss..is/wi......is/.wi....is/..isssss',
  download:
    '.....aa/.....ac/.....ac/.....ac/..aaaacaaa/...accccb/....accb/.....ab/wi........wi/wi........is/wiiiiiiiiiis/isssssssssss',
  play: 'l/ll/llg/llgg/llggg/llgggg/llggggf/llgggg/llggg/llgg/llg/lg/g',
  pause:
    'www....www/wii....wii/wis....wis/wis....wis/wis....wis/wis....wis/wis....wis/wis....wis/wis....wis/iss....iss',
  fullscreen:
    'wwwww....wwwww/wiiii....iiiis/wi..........is/wi..........is/wi..........is/././wi..........is/wi..........is/wi..........is/wiiii....iiiis/issss....sssss',
  exitFull:
    '...wi....wi/...wi....is/...wi....is/wwwwi....iiiii/iiiii....sssss/././wwwww....wwwww/iiiis....wiiii/...is....wi/...is....wi/...is....is',
  hash: '....wi..wi/....wi..wi/...wi..wi/wwwwwwwwwwww/iiiisiiisiii/...wi..wi/..wi..wi/wwwwwwwwwwww/iisiiisiiiii/..wi..wi/.is..is',
  corner: 'wi/wi/wi/wi/wi/wi/wi/wiiiiiiiiiii/isssssssssss',
  moon: '....yy/...yoi/..yooi/.yoooi/yoooom/yoooomi/yooooomi/yoooooomii/.yooooooomm..y/.yooooooooooy/..ymooooooom/...ymmmmmmm/.....mmmmm',
  sun: '......yy/..y...oo...y/.yo........oy/.....yyyy/....yyyyyo/...yyyyyyoo/yo.yyyyyooo.oy/yo.yyyyoooo.oy/...yyyyoooo/....yooooo/.....oooo/.yo........oy/..y...oo...y/......yy',
  send: '.....ww/....wwii/...wwiiii/..wwiiiiii/.wwiwiisiii/wwi.wiis.iii/ii..wiis..ss/....wiis/....wiis/....wiis/....wiis/....wiis/....isss',
  loading:
    '....wwww/..wwiiiiii/.wwi....iis/.wi......is/wi........ss/wi........ss/ii........dd/ii........dd/.ss......dd/.ss......dd/..ss/....ss',
  target:
    '....rrrrrr/..rrwwwwwwrr/.rwwrrrrrrwwr/.rwrwwwwwwrwr/rwrwwrrrrwwrwr/rwrwrwwwwrwrwr/rwrwrwrrwrwrwr/rwrwrwrrwrwrwr/rwrwrwwwwrwrwr/rwrwwrrrrwwrwr/.rwrwwwwwwrwr/.rwwrrrrrrwwr/..rrwwwwwwrr/....rrrrrr',
  pin: '..wwwwww/..wiiiis/...wiis/...wiis/...wiis/.wwwiiiis/wiiiiiiiis/ssssssssss/....ii/....is/....is/....is',
  like: '.....ww/.....wi/.....wi/....wii/...wii/aa.wiiiiiiii/cb.wiiiiiiiis/cb.wiiiiiiis/cb.wiiiiiiis/cb.wiiiiiiis/cb.wiiiiiis/bu.issssss',
  list: 'aa..wwwwwwww/ac..iiiiiiii/././aa..wwwwwwww/ac..iiiiiiii/././aa..wwwwwwww/ac..iiiiiiii',
  tree: 'wwwww/wcccb/bbbbb/.i/.i..yyyyyyy/.iiiymmmmmm/.i..mmmmmmm/.i/.i..yyyyyyy/.iiiymmmmmm/....mmmmmmm',
  sort: '....ww/...wwii/..wwiiii/.wwi..iis/..i....s/././..w....w/.wii..wii/..wiiiii/...wiii/....ss',
  sliders: '.......aaa/wwwwwwwacbwww/iiiiiiicbbiii/.......bbb/././..aaa/wwacbwwwwwwww/iicbbiiiiiiii/..bbb',
  mic: '....wwww/...wiiiis/...wiiiis/...wiiiis/i..wiiiis..i/i..wiiiis..s/i..wiiiis..s/wi..ssss..is/.wi......is/..iiiiiiii/.....ii/.....is/..iiiiiiii',
  logout:
    'wwwwwwww/wi.....s/wi.......l/wi.......ll/wi.......llg/wi...lllllllg/wi...gggggggf/wi.......ggf/wi.......gf/wi.......f/wi.....s/isssssss',
  alarm:
    '.....yy/....yoom/...yoooom/..yooooomm/..yoyooomm/..yoyooomm/..yoyooomm/.yooooooomm/yyyyyyyyyyym/mmmmmmmmmmmm/.....oo/.....mm',
  cube: '.....aac/..aaacccccc/aacccccccbbbbb/bbaacccbbuuuub/bcbbabbuuubbub/bccbcbbuubbbub/bccccbbuubbbub/bccccbbubbbbub/bccbcbbububuub/bbcccbbubbuuub/..bbcbbuuuub/....bbbubb/......bb',
}
for (const [key, pattern] of Object.entries(patterns)) tile[key] = draw(pattern)
tile.up = turn(tile.right, 3)
tile.left = turn(tile.right, 2)
tile.down = turn(tile.right)
tile.liked = draw(patterns.like.replaceAll('w', 'l').replaceAll('i', 'g').replaceAll('s', 'f'))
tile.dislike = turn(tile.like, 2)
tile.disliked = turn(draw(patterns.like.replaceAll('w', 'p').replaceAll('i', 'r').replaceAll('s', 'z')), 2)
tile.pinned = draw(patterns.pin.replaceAll('w', 'p').replaceAll('i', 'r').replaceAll('s', 'z'))
tile.compact = draw(
  'wi..........wi/.wi........wi/..wi.w..w.wi/...wii..iii/...wii..iii/.wwwii..iiiii/././.wwwww..wwwww/...wii..iii/...wis..iis/..wi.s..s.is/.wi........is/is..........is',
)
function frame(x, y, w, h, face, hi = 'w', lo = 's') {
  const im = blank()
  rect(im, x, y, w, h, 'k')
  rect(im, x + 1, y + 1, w - 2, h - 2, lo)
  rect(im, x + 1, y + 1, w - 3, h - 3, hi)
  rect(im, x + 2, y + 2, w - 4, h - 4, face)
  return im
}
function badge(src, code, x = 8, y = 8) {
  const img = blank()
  stamp(img, code, x, y)
  return paste(paste(blank(), src), outline(img))
}
const marks = {
  plus: '..ll/..lg/llgggg/lggggf/..gf/..gf',
  ok: '.....ll/....llg/l..llg/llllg/.llg/..g',
  cross: 'rr..rr/rr..rz/.rrrr/..rr/.rrrz/rr..rz',
  up: '..aa/.acca/accccb/..cb/..cb/..cb',
}
tile.file = stamp(frame(2, 1, 12, 14, 'i'), 'ddddddd/./ddddd/./ddddddd/./dddd', 4, 5)
tile.deliver = badge(tile.file, marks.ok)
tile.folder = draw(
  'yyyyyy/yoooooyyyyyyyy/yoooooooooooom/yoooooooooooom/ymmmmmmmmmmmmm/yyyyyyyyyyyyym/yoooooooooooom/yoooooooooooom/yoooooooooooom/yoooooooooooom/yoooooooooooom/mmttmmmmttmmmm',
)
tile.open = stamp(
  paste(blank(), tile.folder),
  'kkkkkkkkkkkkk/kyyyyyyyyyyyym/kyooooooooooom/yooooooooooom/yooooooooooom/ooooooooooom/mmmtmmmmttmm',
  2,
  7,
)
tile.newFolder = badge(tile.folder, marks.plus)
tile.archive = stamp(
  frame(1, 2, 14, 12, 'm', 'o', 't'),
  'hhhhhhhhhhhh/hmmmmkkmmmmh/kkkkkiikkkkk/hmmmmssmmmmh/htmmmkkmmmth/hmmmmmmmmmmh',
  2,
  5,
)
tile.restore = badge(tile.archive, marks.up)
tile.archived = badge(tile.archive, marks.ok)
tile.archiveOff = paste(blank(), tile.archive)
slash(tile.archiveOff)
tile.database = blank()
for (const y of [10, 6, 2]) {
  paste(tile.database, frame(2, y, 12, 5, 's', 'i', 'd'))
  stamp(tile.database, 'gf', 10, y + 2)
}
tile.terminal = stamp(frame(0, 1, 16, 14, 'n', 's', 'd'), 'l/ll/.gl/..g/.gf/gf...wwww/f', 3, 5)
tile.monitor = stamp(frame(0, 1, 16, 12, 'b', 'i', 'd'), '..kk/..ss/kkkkkkkk/issssssd', 4, 11)
tile.photo = stamp(
  frame(0, 1, 16, 14, 'c'),
  '......yy/......yy/..l/.llg....l/llggg..llg/lgfgggllgggg/ggffgggggfff/ffffffffffff',
  2,
  5,
)
tile.panel = stamp(frame(0, 1, 16, 14, 'i'), 'cccbk/cccbk/bbbbk/cccbk/cccbk/bbbbk/cccbk/cccbk/bbbbk/bbbbk', 2, 3)
tile.split = stamp(frame(0, 1, 16, 14, 'i'), Array(10).fill('aaccckksssss').join('/'), 2, 3)
tile.tasks = stamp(frame(2, 1, 12, 14, 'i'), '..f/gf..dddd/.f/./..f/gf..dddd/.f/./dddddddd', 4, 4)
tile.calendar = stamp(
  frame(1, 2, 14, 13, 'i'),
  'ksskkkkssk/rrrrrrrrrr/zzzzzzzzzz/./dd.dd.dd/dd.dd.dd/./dd.bb.dd/dd.bb.dd',
  3,
  2,
)
tile.wrap = draw(
  'wwwwwwwwwwww/iiiiiiiiiiii/./wwwwwwwwwwi/iiiiiiiiiiss/..........is/......a...is/.....ac...is/www.acccccis/iii..accccs/......c',
)
tile.nowrap = draw(
  'wwwwwwwwwwww/iiiiiiiiiiii/..........a/wwwwwwwwwwca/iiiiiiiiiicb/..........b/wwwwwwwwwwww/iiiiiiiiiiii',
)
tile.palette = draw(
  '....yyyyyy/..yyoorrooom/.yooorroomoom/yooggooooooomm/yooggoooo..omm/yooooooo....om/yoobbooo/yoobboooy/.yoooooooyy/..yoovvoooom/...yovvooom/....mmmmmm',
)
tile.apps = blank()
for (const [x, y, c] of [
  [1, 1, 'b'],
  [1, 8, 'o'],
  [8, 8, 'v'],
])
  paste(tile.apps, frame(x, y, 7, 7, c, 'w', 'd'))
tile.apps = badge(tile.apps, marks.plus, 9, 1)
for (const [key, face, hi, lo, mark] of [
  ['help', 'b', 'a', 'u', 'wwww/ww..ww/....ww/...ww/..ww/./..ww'],
  ['info', 'b', 'a', 'u', '..ww/./.www/..ww/..ww/..ww/.wwww'],
  ['error', 'z', 'r', 'h', 'ww...ww/.ww.ww/..www/...w/..www/.ww.ww/ww...ww'],
  ['success', 'g', 'l', 'f', marks.ok.replace(/[lg]/g, 'w')],
])
  tile[key] = stamp(frame(1, 1, 14, 14, face, hi, lo), mark, 5, key === 'success' ? 6 : 4)
tile.shield = draw(
  '.....ii/..iiiwwiii/iiiwwwwwwiii/isbbbbbbuusi/isbbbbbbuusi/isbbbbbbuusi/isbbbbbbuusi/isbbbbbbuusi/.isbbbbbuui/.isbbbbuusi/..isbbbuui/...issssi/....issi/.....si',
)
tile.shieldOk = badge(tile.shield, marks.ok)
tile.shieldWrite = badge(tile.shield, '....pr/...oyp/..oym/.oym/ipt/k')
tile.shieldWarn = badge(tile.shield, 'rr/rr/rr/rr/./rr', 10, 8)
tile.shieldAuto = badge(tile.shield, '.yyyy/yy..yy/yy..yy/yyyyyy/yy..yy/yy..yy')
tile.upload = badge(tile.file, marks.up)
tile.blocked = badge(tile.file, marks.cross)
const atlas = blank(16 * columns, 16 * rows)
Object.keys(icons).forEach((key, i) => {
  if (!tile[key]) throw Error(key)
  paste(atlas, tile[key], (i % columns) * 16, Math.floor(i / columns) * 16)
})
save('assets/tex/icons.png', atlas)

// 24×18 与 DSH 鱼标等宽，侧栏以原始尺寸显示。
const whale = outline(
  stamp(
    blank(24, 18),
    [
      '.....................ac',
      '.................cc.acc',
      '.....aaaaaa......bcbccu',
      '...aawwaacccc.....bcbbu',
      '..awacccccccbb.....bbu',
      '.acccccbbbbbbbb...cbu',
      '.ccckkbbbbbbbbbcccbu',
      '.cbkwkbbbbbbbbbbbbbbu',
      '.bbkkkbbbbbbbbbbbuuu',
      '.ubbbbbbbbbbbubbuu',
      '.wwwiiibbbbuubuui',
      '..iwwwwwuubbbuii',
      '...iiwwwibbbuis',
      '.....sssiubuis',
      '........suuu',
    ].join('/'),
    0,
    1,
  ),
  'n',
)
save('assets/tex/brand.png', whale)
save('assets/tex/favicon.png', paste(blank(32), whale, 0, 4, 32, 24))

const letters = {
  D: '11110/10001/10001/10001/10001/10001/11110',
  E: '11111/10000/10000/11110/10000/10000/11111',
  P: '11110/10001/10001/11110/10000/10000/10000',
  S: '01111/10000/10000/01110/00001/00001/11110',
  K: '10001/10010/10100/11000/10100/10010/10001',
  H: '10001/10001/10001/11111/10001/10001/10001',
  A: '01110/10001/10001/11111/10001/10001/10001',
  R: '11110/10001/10001/11110/10100/10010/10001',
  N: '10001/11001/11001/10101/10011/10011/10001',
}
function word(im, text, x, y, scale, colors) {
  for (const letter of text) {
    letters[letter].split('/').forEach((line, j) =>
      [...line].forEach((v, i) => {
        if (v === '1') rect(im, x + i * scale, y + j * scale, scale, scale, colors[j])
      }),
    )
    x += 6 * scale
  }
}
const logo = blank(156, 24)
word(logo, 'DEEPSEEK', 2, 7, 2, 'ddddddd')
word(logo, 'DEEPSEEK', 2, 4, 2, 'wwwiiis')
rect(logo, 101, 5, 53, 15, 'n')
rect(logo, 100, 6, 55, 13, 'n')
rect(logo, 101, 6, 53, 12, 'g')
rect(logo, 102, 6, 51, 1, 'l')
rect(logo, 101, 7, 53, 11, 'f')
word(logo, 'HARNESS', 107, 10, 1, 'nnnnnnn')
word(logo, 'HARNESS', 107, 9, 1, 'wwwwwww')
save('assets/tex/wordmark.png', outline(logo, 'n'))

// 插件商店、小图标和悬浮设置按钮使用同一个像素齿轮。
const badgeArt = frame(0, 0, 16, 16, 'f', 'l', 'n')
rect(badgeArt, 2, 2, 12, 11, 'g')
paste(badgeArt, tile.settings)
save('assets/icon-180.png', paste(blank(180), badgeArt, 2, 2, 176, 176))
const paths = new Map()
for (let y = 0; y < 16; y++)
  for (let x = 0; x < 16; x++) {
    const color = get(badgeArt, x, y).toString(16).padStart(8, '0').slice(0, 6)
    paths.set(color, (paths.get(color) || '') + `M${x} ${y}h1v1h-1z`)
  }
writeFileSync(
  new URL('../icon.svg', import.meta.url),
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 16 16" shape-rendering="crispEdges">\n' +
    Array.from(paths, ([color, d]) => `  <path fill="#${color}" d="${d}"/>`).join('\n') +
    '\n</svg>\n',
)
