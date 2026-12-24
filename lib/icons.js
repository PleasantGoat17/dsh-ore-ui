// DSH 的 SVG 没有图标名。仅匹配已知 viewBox 和图形特征，保留原节点与事件。
// 同形图标用第二条路径或填充色区分。顺序也是 icons.png 中的格子顺序。
export const icons = {
  newChat: ['[viewBox="0 0 16 16"]:has(> path[d^="M2.37091 11.2501C1.58745"])'],
  chat: ['[viewBox="0 0 16 16"]:has(> path[d="M5 6.75H11"])'],
  globe: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M7.99986 14.0887C11.3626"])',
    '[viewBox="0 0 36 36"]:has(> path[d^="M17.9995 28.1465C23.6034"])',
  ],
  inspect: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M4.67398 4.25061L1.36094"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M6 2H5a2 2 0 0 0-2 2v2a2"])',
  ],
  file: [
    '[viewBox="0 0 16 16"]:has(> path[d="M4.9375 5.90295H11.0625"]:nth-last-child(3))',
    '[viewBox="0 0 16 16"]:has(> path[d^="M3.51919 14.5069H12.4807"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M3.75275 14.271H12.2473C"])',
  ],
  folder: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M1.50439 3.11059C1.50439"])',
    '[viewBox="0 0 28 28"]:has(> path[d^="M2.80078 10.2112C2.80078"])',
    '[viewBox="0 0 36 36"]:has(> path[d^="M10.7603 27.922H24.6817C"])',
  ],
  search: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M6.58727 11.8586C9.55061"])',
    '[viewBox="0 0 14 14"]:has(> path[d^="M10.28 5.86536C10.28 3.4"])',
    '[viewBox="0 0 36 36"]:has(> path[d^="M26.5362 26.9865L22.3813"])',
  ],
  settings: ['[viewBox="0 0 16 16"]:has(> path[d^="M8 9.75012C8.9665 9.7501"])'],
  panel: ['[viewBox="0 0 16 16"]:has(> path[d^="M13.5 1.5H2.5C1.94772 1."])'],
  more: ['[viewBox="0 0 16 16"]:has(> path[d^="M3 9C3.55228 9 4 8.55228"])'],
  plus: ['[viewBox="0 0 16 16"]:has(> path[d="M8 2V14"]+path[d="M2 8H14"])'],
  minus: ['[viewBox="0 0 16 16"]:has(> path[d="M2 8h12"]:only-child[stroke-width="1.5"])'],
  check: ['[viewBox="0 0 16 16"]:has(> path[d^="M2.25 8.5L5.49732 11.747"])'],
  branch: ['[viewBox="0 0 16 16"]:has(> path[d^="M1.01503 8.0001L5.6964 8"])'],
  down: ['[viewBox="0 0 16 16"]:has(> path[d^="M4 6L7.29289 9.29289C7.6"])'],
  left: ['[viewBox="0 0 16 16"]:has(> path[d^="M10 4L6.70711 7.29289C6."])'],
  right: ['[viewBox="0 0 16 16"]:has(> path[d^="M6 12L9.29289 8.70711C9."])'],
  triangle: ['[viewBox="0 0 16 16"]:has(> path[d^="M5.5 4.5C5.5 4.40714 5.5"])'],
  up: ['[viewBox="0 0 16 16"]:has(> path[d^="M12 10L8.70711 6.70711C8"])'],
  close: [
    '[viewBox="0 0 16 16"]:has(> path[d="M2.5 2.5L13.5 13.5"])',
    '[viewBox="0 0 16 16"]:has(> path[d="M3.5 3.5L12.5 12.5"])',
  ],
  error: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M15 8A7 7 0 1 1 1 8A7 7 "])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M8.90039 3.97328V9.079"])',
  ],
  copy: ['[viewBox="0 0 16 16"]:has(> path[d^="M11.9792 1.53296C13.36 1"])'],
  refresh: [
    '[viewBox="0 0 16 16"]:has(> path[d="M14.4999 1.5V5.1H10.8999"])',
    '[viewBox="0 0 36 36"]:has(> path[d^="M18.0486 28.4901C12.0858"])',
  ],
  like: ['[viewBox="0 0 16 16"]:has(> path[d^="M13.537 8.12098L12.3983 "]:not([fill="currentColor"]))'],
  liked: ['[viewBox="0 0 16 16"]:has(> path[d^="M13.537 8.12098L12.3983 "][fill="currentColor"])'],
  dislike: ['[viewBox="0 0 16 16"]:has(> path[d^="M2.46302 8.06749L3.60171"]:not([fill="currentColor"]))'],
  disliked: ['[viewBox="0 0 16 16"]:has(> path[d^="M2.46302 8.06749L3.60171"][fill="currentColor"])'],
  share: ['[viewBox="0 0 16 16"]:has(> path[d^="M14.1256 7.58723C14.3483"])'],
  deliver: ['[viewBox="0 0 16 16"]:has(> path[d="M6.15479 4.91687H9.84543"])'],
  edit: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M8.85596 2.69971H4.19971"])',
    '[viewBox="0 0 12 12"]:has(> path[d^="M7.4553 1.01221C8.028"])',
  ],
  think: ['[viewBox="0 0 16 16"]:has(> path[d^="M10.2854 5.71481C12.9673"])'],
  agent: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M6.51867 12.3282C7.29816"])',
    '[viewBox="0 0 36 36"]:has(> rect[x="14.9893"][y="15.1877"])',
  ],
  insert: ['[viewBox="0 0 16 16"]:has(> path[d^="M5 2.5H3.5C3.23478 2.5 2"])'],
  link: ['[viewBox="0 0 16 16"]:has(> path[d^="M6.59961 9.40051C6.82779"])'],
  external: ['[viewBox="0 0 16 16"]:has(> path[d^="M11.7256 2.77441C12.5538"])'],
  enhance: ['[viewBox="0 0 16 16"]:has(> path[d="M1.98486 2.95374H14.0151"])'],
  trash: ['[viewBox="0 0 16 16"]:has(> path[d="M1.28149 3.88831H14.7187"])'],
  warning: [
    '[viewBox="0 0 16 16"]:has(> path[d="M8 4.29199V9.79199"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M6.87 2.6a1.33 1.33 0 0 "])',
  ],
  success: [
    '[viewBox="0 0 36 36"]:has(> path[d^="M28.1936 14.6936L19.8066"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M12.5303 6.53027L8.80273"])',
  ],
  user: ['[viewBox="0 0 16 16"]:has(> path[d^="M8 8.25C9.51878 8.25 10."])'],
  users: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M6 8.25C7.51878 8.25 8.7"])',
    '[viewBox="0 0 20 20"]:has(> path[d^="M5.99951 12.7L8.95546 14"])',
  ],
  plane: ['[viewBox="0 0 16 16"]:has(> path[d^="M4.74024 9.11029L1.82882"])'],
  stop: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M12.5 2.5H3.5C2.94772 2."])',
    '[viewBox="0 0 16 16"]:has(> rect:only-child[x="3"][y="3"][width="10"][height="10"][rx="3"][fill="currentColor"])',
  ],
  clip: ['[viewBox="0 0 16 16"]:has(> path[d^="M12.75 4.5V9.5C12.75 10."])'],
  loading: [
    '[viewBox="0 0 24 24"][data-state="ongoing"]:has(> g > circle[cx="12"][cy="12"][r="9.5"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M12.596 12.596C11.687 13"])',
  ],
  download: ['[viewBox="0 0 16 16"]:has(> path[d="M8 1.95317V10.0469"])'],
  play: ['[viewBox="0 0 16 16"]:has(> path[d^="M10.3329 7.91346C10.3996"])'],
  pause: ['[viewBox="0 0 16 16"]:has(> path[d="M6.5 5V11"]+path[d="M9.5 5V11"])'],
  fullscreen: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M2.33154 9.40576V13.1685"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M2.33203 10.4054V13.1681"])',
  ],
  hash: ['[viewBox="0 0 16 16"]:has(> path[d^="M6.27612 1.5L4.52612 14."])'],
  plugin: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M3.16143 6.59068L1.75205"])',
    '[viewBox="0 0 36 36"]:has(> path[d^="M24.6294 8.63696C26.2862"])',
  ],
  terminal: [
    '[viewBox="0 0 16 16"]:has(> path[d="M3 4L7 8L3 12"])',
    '[viewBox="0 0 36 36"]:has(> path[d^="M10 11L16.606 17.606C16."])',
  ],
  palette: ['[viewBox="0 0 16 16"]:has(> path[d^="M3.25 7.16357C3.20417 7."])'],
  newFolder: ['[viewBox="0 0 16 16"]:has(> path[d^="M5.54492 2.06738C5.91034"])'],
  open: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M12.3994 13.5986H2.04956"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M2.55912 7.93683C2.67584"])',
  ],
  corner: ['[viewBox="0 0 9 11"]:has(> path[d^="M0.5 0V7C0.5 7.79565 0.8"])'],
  sun: ['[viewBox="0 0 16 16"]:has(> path[d^="M8.00007 11.8117C10.1052"])'],
  moon: ['[viewBox="0 0 16 16"]:has(> path[d^="M14.1127 8.70663C14.2576"])'],
  monitor: [
    '[viewBox="0 0 16 16"]:has(> path[d="M5 14.5H11"])',
    '[viewBox="0 0 16 16"]:has(> path[d="M5 14h6M8 11.5V14"])',
  ],
  data: ['[viewBox="0 0 16 16"]:has(> path[d^="M7.8667 0.349609C8.96906"])'],
  database: ['[viewBox="0 0 16 16"]:has(> path[d^="M13.1967 5.1869C13.7232 "])'],
  clock: [
    '[viewBox="0 0 16 16"]:has(> path[d="M8 4.31V8.46L11 10.08"])',
    '[viewBox="0 0 16 16"]:has(> path[d="M8 4.75V8l2.25 1.5"])',
  ],
  gauge: ['[viewBox="0 0 16 16"]:has(> path[d^="M3.4041 13.096C2.49514 1"])'],
  send: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M6.97211 1.94476C7.55785"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M8.3125 0.980183C8.66767"])',
  ],
  tasks: ['[viewBox="0 0 16 16"]:has(> path[d^="M3.75 6.25C4.7165 6.25 5"])'],
  plan: ['[viewBox="0 0 16 16"]:has(> path[d^="M8.97212 14.3693C9.17511"])'],
  target: ['[viewBox="0 0 16 16"]:has(> path[d^="M11.5 8C11.5001 8.69227 "])'],
  sparkle: ['[viewBox="0 0 16 16"]:has(> path[d^="M5.875 3C5.875 6.33333 7"])'],
  skill: ['[viewBox="0 0 17 17"]:has(> path[d="M4.57788 5.77124H10.7029"])'],
  help: ['[viewBox="0 0 16 16"]:has(> path[d^="M5.75 6.69646C5.75 6.298"])'],
  info: [
    '[viewBox="0 0 14 14"]:has(> path[d^="M12.5757 7.00012C12.5757"])',
    '[viewBox="0 0 16 16"][data-role-icon="information"]:has(> path[d="M8 7.75v3.4"])',
  ],
  plugins: ['[viewBox="0 0 16 16"]:has(> path[d^="M7.84457 5.06199C11.6605"])'],
  alarm: [
    '[viewBox="0 0 17 17"]:has(> path[d^="M4.09372 11.9895L3.11865"])',
    '[viewBox="0 0 14 14"]:has(> path[d^="M3.6355 6.93969C3.6355 4"])',
  ],
  archive: ['[viewBox="0 0 16 16"]:has(> path[d^="M2.5 5.5V13.5C2.5 13.765"])'],
  wrap: [
    '[viewBox="0 0 16 16"]:has(> path[d="M2.3457 3.19299H13.6541"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M10.9999 8C10.9999 6.895"])',
  ],
  nowrap: ['[viewBox="0 0 16 16"]:has(> path[d^="M12.3535 7.64645C12.5487"])'],
  split: ['[viewBox="0 0 16 16"]:has(> path[d^="M6 1.5H2.5C1.94772 1.5 1"])'],
  compact: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M8 1.5C8.85359 1.5 9.698"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="m2.5 2.5 3.75 3.75M3 6.2"])',
  ],
  restore: ['[viewBox="0 0 20 20"]:has(> path[d^="M10 14.1V10.1M7.85 12.05"])'],
  pin: ['[viewBox="0 0 16 16"]:has(> path[d^="M9.96976 1.70572L13.1554"]:not([fill="currentColor"]))'],
  pinned: ['[viewBox="0 0 16 16"]:has(> path[d^="M9.96976 1.70572L13.1554"][fill="currentColor"])'],
  list: ['[viewBox="0 0 16 16"]:has(> path[d^="M6 3.5h7.5M6 8h7.5M6 12."])'],
  tree: ['[viewBox="0 0 16 16"]:has(> path[d^="M14 12.05c0 .8-.65 1.45-"])'],
  sort: ['[viewBox="0 0 16 16"]:has(> path[d="m5.1 6 2.9-2.9L10.9 6"])'],
  archiveOff: ['[viewBox="0 0 16 16"]:has(> path[d="m2.2 1.3 11.6 12.8"])'],
  archived: ['[viewBox="0 0 16 16"]:has(> path[d="m6 9.35 1.4 1.4 2.6-2.6"])'],
  sliders: ['[viewBox="0 0 16 16"]:has(> path[d="M2.3 5h5.85M12.05 5h1.65"])'],
  mic: ['[viewBox="0 0 16 16"]:has(> path[d^="M2.35 8.675C3.075 11.3 5"])'],
  shieldOk: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M5.08545 8.13775L7.18455"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M12.1654 5.7552L8.9447 9"])',
  ],
  shieldWrite: ['[viewBox="0 0 16 16"]:has(> path[d^="M6.4209 1.68067C7.43922 "])'],
  shieldWarn: [
    '[viewBox="0 0 16 16"]:has(> path[d="M8 4.39209V9.89209"])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M10.6074 4.40278L8.00975"])',
  ],
  shieldAuto: ['[viewBox="0 0 16 16"]:has(> path[d^="M5.75 10.15L8 4.95L10.25"])'],
  photo: ['[viewBox="0 0 16 16"]:has(> path[d^="M12.4326 2.38086H3.56763"])'],
  exitFull: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M9.5 1.5V6.5H14.5M1.5 9."])',
    '[viewBox="0 0 16 16"]:has(> path[d^="M9 2.5V6C9 6.26522 9.105"])',
  ],
  calendar: ['[viewBox="0 0 14 14"]:has(> path[d="M1.4 5.6H12.6"])'],
  logout: ['[viewBox="0 0 14 14"]:has(> path[d^="M3.9961 1.40039C3.37842 "])'],
  compass: ['[viewBox="0 0 16 16"]:has(> path[d^="M10.6101 5.39014L8.99014"])'],
  cube: ['[viewBox="0 0 16 16"]:has(> path[d^="M7.99998 2.5L12.9 5.2V10"])'],
  apps: [
    '[viewBox="0 0 22 22"]:has(> path[d^="M5.45873 5.04102H7.90157"])',
    '[viewBox="0 0 16 16"]:has(> path[d="M11.75 1.75v5M9.25 4.25h5"], > path[d="M11.25 2.25v5M8.75 4.75h5"])',
  ],
  wrench: [
    '[viewBox="0 0 16 16"]:has(> path[d^="M14 3.3a3.8 3.8 0 0 1-4."])',
    '[viewBox="0 0 24 24"]:has(> path[d^="M14.7 6.3a1 1 0 0 0 0 1."])',
  ],
  shield: ['[viewBox="0 0 16 16"]:has(> path:only-child[d^="M6.80132 2.14853C7.70663"])'],
  eye: ['[viewBox="0 0 16 16"]:has(> path[d^="M1.5 8C2.9 5.25 5.25"][d$="10 8Z"])'],
  eyeOff: ['[viewBox="0 0 16 16"]:has(> path[d^="M1.5 8C2.9 5.25 5.25"][d$="L13.5 13.5"])'],
  upload: ['[viewBox="0 0 115 84"]:has(> g[clip-path="url(#dshDropOverlayClip)"])'],
  blocked: ['[viewBox="0 0 115 84"]:has(> path[d^="M29.6829 4.63701L11.0677"])'],
}

// 一个图集只发一次请求，沿用 SVG 自身的盒子、变换、无障碍属性和点击区域。
export const columns = 11
export const rows = Math.ceil(Object.keys(icons).length / columns)
export function position(index) {
  return `${((index % columns) * 100) / (columns - 1)}% ${(Math.floor(index / columns) * 100) / (rows - 1)}%`
}

export function iconCss(base) {
  const rules = Object.entries(icons).map(([name, selectors], index) => {
    let selector = selectors.map((s) => 'svg' + s).join(',')
    if (name === 'loading') selector += ',._7BRq-W_spinner::before'
    return `${selector}{background:var(--ore-icons) ${position(index)}/${columns * 100}% ${rows * 100}% no-repeat!important;image-rendering:pixelated;&>*{opacity:0!important}}`
  })
  return `html[data-ore-ui="on"]{--ore-icons:url("${base}/tex/icons.png");${rules.join('\n')}}`
}
