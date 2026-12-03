import { writeFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { STORIES, STATS, TIMELINE, EXCLUDED, REGION_COLORS } from "./data.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const htmlPath = "/tmp/makefun-news-20261203.html";
const shotPath = "/tmp/makefun-news-20261203-shot.png";
const outPath = join(root, "entry.png");
const chrome = "/root/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome";

const esc = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

const tierColor = {
  CONFIRMED: "#1f7a4d",
  OFFICIAL: "#28539c",
  REPORTED: "#b46b17",
  CLAIM: "#b92e2e"
};

const regionShort = {
  "Europe": "EUROPE",
  "North America": "N. AMERICA",
  "Latin America": "LATIN AM.",
  "Middle East": "MIDDLE EAST",
  "Africa": "AFRICA",
  "South Asia": "S. ASIA",
  "East Asia": "EAST ASIA",
  "Southeast Asia": "SE ASIA",
  "Oceania": "OCEANIA"
};

function verificationBadge(tier, small = false) {
  return `<span class="verify ${small ? "verifySmall" : ""}" style="background:${tierColor[tier]}">${tier}</span>`;
}

function scene(visual, id) {
  const sky = ["#c9e0e7", "#ead6aa", "#cad9c7", "#d8e2ee"][id % 4];
  const wrap = (inner, bg = sky) => `<svg class="sceneSvg" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="120" fill="${bg}"/>${inner}</svg>`;
  const cloud = `<path d="M31 24c7-10 22-9 27 1 10-4 22 2 24 12H20c1-7 5-11 11-13z" fill="#f6f0df" opacity=".85"/><path d="M239 17c6-8 18-8 23 0 9-3 19 2 21 10h-53c1-5 4-8 9-10z" fill="#f6f0df" opacity=".72"/>`;
  if (visual === "strike") return wrap(`
    <rect width="320" height="120" fill="#172b45"/>
    <circle cx="281" cy="24" r="17" fill="#e7c97b"/>
    <path d="M0 87h320v33H0z" fill="#0c1728"/>
    <path d="M16 82V51h26v31M49 82V38h31v44M91 82V58h25v24M228 82V48h30v34M267 82V58h27v24" fill="#253d5b"/>
    <path d="M121 87h97V57l-49-19-48 19z" fill="#dccca7"/>
    <path d="M136 87V68h22v19M169 87V66h32v21" fill="#806b54"/>
    <path d="M161 38l18 13-9 2 15 13-39-9 9-3-14-13z" fill="#f3d04e"/>
    <path d="M156 39l-26-18M166 39l34-22M169 49l39 3" stroke="#e84d35" stroke-width="3" stroke-linecap="round"/>
    <path d="M35 23l18 7-18 7zM242 11l17 7-17 7z" fill="#b8c2cf"/>
    <path d="M50 30h150" stroke="#e84d35" stroke-width="2" stroke-dasharray="5 5"/>
    <circle cx="202" cy="31" r="5" fill="#e84d35"/>
    <path d="M191 21c9-8 25-5 27 7 10-2 19 5 20 14h-58c0-9 4-17 11-21z" fill="#68798e"/>
    <text x="16" y="18" font-family="DejaVu Sans Condensed" font-size="13" font-weight="bold" fill="#f5ead0">AIR RAID</text>`);
  if (visual === "chip") return wrap(`
    <rect width="320" height="120" fill="#e7edf0"/>
    <path d="M31 91V44h258v47" fill="#d8d1bd"/><path d="M22 44h276l-138-28z" fill="#c6bda5"/>
    <path d="M48 91V55h15v36M82 91V55h15v36M116 91V55h15v36M150 91V55h15v36M184 91V55h15v36M218 91V55h15v36M252 91V55h15v36" fill="#f5efd9"/>
    <rect x="108" y="33" width="104" height="61" rx="8" fill="#17364e"/>
    <rect x="126" y="47" width="68" height="33" rx="4" fill="#1f7d7a"/>
    <path d="M141 63h38M160 50v27" stroke="#d5a840" stroke-width="3"/>
    <path d="M103 42H85M103 55H76M103 68H86M103 81H81M217 42h19M217 55h27M217 68h19M217 81h24" stroke="#d5a840" stroke-width="4" stroke-linecap="round"/>
    <path d="M29 102c49-20 91-20 132 0s91 20 132 0" stroke="#b9322b" stroke-width="4" fill="none" stroke-dasharray="8 6"/>
    <text x="132" y="75" font-family="DejaVu Sans Condensed" font-size="13" font-weight="bold" fill="#f5ead0">AI CHIP</text>`);
  if (visual === "heat") return wrap(`
    <rect width="320" height="120" fill="#f1c86e"/>
    <circle cx="257" cy="35" r="31" fill="#e35c2f"/>
    <path d="M0 76c34-15 60 13 94 0s62 13 96 0 62 13 130-3v47H0z" fill="#176d7a"/>
    <path d="M0 88c39-11 65 10 99 0s63 10 99 0 61 8 122-2" stroke="#f8efd8" stroke-width="4" fill="none" opacity=".8"/>
    <path d="M57 89V28c0-9 7-16 16-16s16 7 16 16v61" fill="#f6efdd" stroke="#17364e" stroke-width="4"/>
    <circle cx="73" cy="91" r="18" fill="#c93127" stroke="#17364e" stroke-width="4"/>
    <path d="M73 81V29" stroke="#c93127" stroke-width="8" stroke-linecap="round"/>
    <path d="M93 31h13M93 45h10M93 59h13" stroke="#17364e" stroke-width="3"/>
    <text x="112" y="34" font-family="DejaVu Sans Condensed" font-size="19" font-weight="bold" fill="#17364e">2.05°C</text>
    <text x="113" y="51" font-family="DejaVu Sans Condensed" font-size="11" fill="#17364e">NOVEMBER</text>`);
  if (visual === "flood") return wrap(`
    <rect width="320" height="120" fill="#9fb8c5"/>
    <path d="M29 8l-13 34M72 4L59 38M116 7l-13 34M161 4l-13 34M207 7l-13 34M252 4l-13 34M296 8l-13 34" stroke="#e8f0f2" stroke-width="3" stroke-linecap="round" opacity=".75"/>
    <path d="M0 73c42-9 73 8 109 0s74 8 111 0 57-5 100 3v44H0z" fill="#206f78"/>
    <path d="M28 77l31-42 31 42z" fill="#c87531"/><path d="M51 77V51h16v26" fill="#6b4c35"/>
    <path d="M116 79l36-48 36 48z" fill="#e0b64f"/><path d="M143 79V50h18v29" fill="#6b4c35"/>
    <path d="M216 78l30-40 30 40z" fill="#bd4d38"/><path d="M239 78V53h15v25" fill="#6b4c35"/>
    <path d="M4 84c49 10 91-9 136 0s91 10 180-2" stroke="#f4ead2" stroke-width="3" fill="none" opacity=".75"/>
    <path d="M0 101c53 9 95-8 143 0s96 9 177-1v20H0z" fill="#15535f"/>
    <text x="15" y="22" font-family="DejaVu Sans Condensed" font-size="13" font-weight="bold" fill="#17364e">67 SITES FLOODED</text>`);
  if (visual === "boat") return wrap(`
    <rect width="320" height="120" fill="#18324e"/>
    <circle cx="275" cy="24" r="18" fill="#e7d38c"/>
    <path d="M0 73c36-13 65 11 99 0s68 11 103 0 65 9 118-2v49H0z" fill="#0e5c68"/>
    <path d="M82 70c34 11 105 11 145 0l-17 24H99z" fill="#7b4e32"/>
    <path d="M99 67h112" stroke="#d9c18d" stroke-width="5" stroke-linecap="round"/>
    <circle cx="112" cy="58" r="5" fill="#f2d4ae"/><circle cx="132" cy="55" r="5" fill="#c58b62"/><circle cx="153" cy="57" r="5" fill="#f2d4ae"/><circle cx="174" cy="55" r="5" fill="#c58b62"/><circle cx="194" cy="58" r="5" fill="#f2d4ae"/>
    <path d="M107 65v-9M127 65v-11M148 65v-9M169 65v-11M189 65v-8" stroke="#28384a" stroke-width="5"/>
    <path d="M0 89c43 10 81-8 122 0s84 9 198-3" stroke="#dce9e7" stroke-width="4" fill="none" opacity=".75"/>
    <text x="16" y="24" font-family="DejaVu Sans Condensed" font-size="13" font-weight="bold" fill="#f5ead0">ATLANTIC ROUTE</text>`);
  if (visual === "parliament") return wrap(`
    <rect width="320" height="120" fill="#dfe7dc"/>
    <path d="M160 16c36 0 58 15 63 35H97c5-20 27-35 63-35z" fill="${id === 6 ? "#c35d36" : "#6d7d58"}"/>
    <rect x="91" y="48" width="138" height="12" fill="#c3b58f"/>
    <path d="M78 99V60h164v39" fill="#eadfbd"/>
    <path d="M72 60h176l-88-24z" fill="#d0bf96"/>
    <path d="M91 99V68h12v31M116 99V68h12v31M141 99V68h12v31M166 99V68h12v31M191 99V68h12v31M216 99V68h12v31" fill="#fff5d7"/>
    <rect x="62" y="98" width="196" height="9" fill="#b9a77e"/>
    <path d="M29 110c26-15 52-15 78 0M213 110c26-15 52-15 78 0" stroke="#577b47" stroke-width="8" fill="none"/>
    <circle cx="42" cy="105" r="4" fill="#20344d"/><circle cx="55" cy="101" r="4" fill="#20344d"/><circle cx="267" cy="101" r="4" fill="#20344d"/><circle cx="281" cy="105" r="4" fill="#20344d"/>
    <text x="128" y="43" font-family="DejaVu Sans Condensed" font-size="15" font-weight="bold" fill="#fff5d7">${id === 6 ? "850" : "6+6"}</text>`);
  if (visual === "forest") return wrap(`
    <rect width="320" height="120" fill="#cfe0c2"/>
    <path d="M0 81c51-20 96-20 143 0s94 18 177-3v42H0z" fill="#2e714e"/>
    <path d="M23 80V43M23 43l-22 29h44zM23 28L0 58h46z" fill="#1f5b3c"/><rect x="19" y="75" width="8" height="28" fill="#65462f"/>
    <path d="M271 79V40M271 40l-23 30h46zM271 24l-25 35h50z" fill="#1f5b3c"/><rect x="267" y="74" width="8" height="30" fill="#65462f"/>
    <path d="M111 93c25-35 64-35 94 0" stroke="#8a5a36" stroke-width="23" fill="none"/>
    <path d="M122 92c20-25 52-25 72 0" stroke="#d6b166" stroke-width="12" fill="none"/>
    <path d="M96 95h127" stroke="#6f4a2c" stroke-width="5"/>
    <path d="M155 58l20-21 20 21-20 20z" fill="#b73a32"/>
    <path d="M152 66h45" stroke="#3b2c22" stroke-width="4"/>
    <text x="116" y="24" font-family="DejaVu Sans Condensed" font-size="14" font-weight="bold" fill="#17364e">423 / 773</text>`);
  if (visual === "bitcoin") return wrap(`
    <rect width="320" height="120" fill="#e6e0d2"/>
    <path d="M24 88h268" stroke="#17364e" stroke-width="3"/>
    <path d="M38 83l40-28 38 12 39-31 41 4" stroke="#2d7c68" stroke-width="4" fill="none"/>
    <path d="M197 40l54 42-17-2 22 24-73-31 15 1-27-27z" fill="#b9322b"/>
    <circle cx="93" cy="52" r="38" fill="#d99a24" stroke="#17364e" stroke-width="5"/>
    <circle cx="93" cy="52" r="28" fill="#efbd4d"/>
    <text x="77" y="65" font-family="DejaVu Serif" font-size="42" font-weight="bold" fill="#17364e">₿</text>
    <path d="M161 33l18-18M169 43l23-13M176 54l26-6" stroke="#b9322b" stroke-width="4" stroke-linecap="round"/>
    <text x="206" y="31" font-family="DejaVu Sans Condensed" font-size="18" font-weight="bold" fill="#b9322b">-12%</text>`);
  if (visual === "fire") return wrap(`
    <rect width="320" height="120" fill="#28384a"/>
    <path d="M0 87h320v33H0z" fill="#141f2d"/>
    <path d="M38 87V48h65v39M112 87V39h83v48M207 87V53h72v34" fill="#6d5a4a"/>
    <path d="M48 87V64h16v23M74 87V64h16v23M127 87V61h17v26M156 87V61h17v26M222 87V66h17v21M249 87V66h17v21" fill="#1b2838"/>
    <path d="M141 52c-16-20 8-27 1-45 20 13 33 25 26 45 13-6 18-16 17-28 16 20 13 42-3 55z" fill="#e5682f"/>
    <path d="M157 66c-8-13 8-18 4-31 14 12 19 22 12 34 8-4 11-10 12-17 8 14 4 26-7 34z" fill="#f2c14f"/>
    <path d="M42 39c18-19 46-9 55 10M211 43c19-17 47-7 55 12" stroke="#6e7b88" stroke-width="10" fill="none" opacity=".7"/>
    <text x="16" y="22" font-family="DejaVu Sans Condensed" font-size="13" font-weight="bold" fill="#f5ead0">38 DEAD</text>`);
  if (visual === "troops") return wrap(`
    <rect width="320" height="120" fill="#cfd9d2"/>
    <path d="M0 91h320v29H0z" fill="#776f5e"/>
    <path d="M139 120l21-74 21 74" fill="#e5ddc7"/>
    <path d="M160 46v74" stroke="#b9322b" stroke-width="3" stroke-dasharray="8 7"/>
    <path d="M160 14l62 21v31c0 26-24 42-62 54-38-12-62-28-62-54V35z" fill="#28539c" stroke="#17364e" stroke-width="4"/>
    <path d="M160 28l40 14v22c0 17-15 28-40 38-25-10-40-21-40-38V42z" fill="#f0e5c9"/>
    <path d="M134 60h52M160 34v52" stroke="#28539c" stroke-width="8"/>
    <circle cx="83" cy="89" r="13" fill="#485f45"/><circle cx="237" cy="89" r="13" fill="#485f45"/>
    <path d="M70 88c6-13 21-13 27 0M224 88c6-13 21-13 27 0" stroke="#2c3e2c" stroke-width="5" fill="none"/>
    <text x="123" y="24" font-family="DejaVu Sans Condensed" font-size="15" font-weight="bold" fill="#17364e">500 TROOPS</text>`);
  if (visual === "pipeline") return wrap(`
    <rect width="320" height="120" fill="#d9e1d4"/>
    <path d="M0 78c49-24 98-23 147 0s93 21 173-8v50H0z" fill="#6b8c58"/>
    <path d="M19 75h282" stroke="#a55332" stroke-width="13" stroke-linecap="round"/>
    <path d="M19 75h282" stroke="#d8b069" stroke-width="5" stroke-linecap="round"/>
    <path d="M67 75v25M143 75v25M220 75v25" stroke="#5b3c2d" stroke-width="5"/>
    <path d="M232 31h52v43h-52z" fill="#7d857d"/><path d="M240 31V15h12v16M263 31V10h13v21" fill="#6b726c"/>
    <path d="M238 45h12M258 45h12M238 58h12M258 58h12" stroke="#e4d49b" stroke-width="4"/>
    <path d="M74 35c18-25 51-25 69 0-19 23-50 23-69 0z" fill="#3f8b4d"/>
    <path d="M80 35h57M109 15v40" stroke="#d9e9c8" stroke-width="3"/>
    <text x="18" y="25" font-family="DejaVu Sans Condensed" font-size="14" font-weight="bold" fill="#17364e">ONE-YEAR APPROVALS</text>`);
  if (visual === "health") return wrap(`
    <rect width="320" height="120" fill="#dce7e8"/>
    <path d="M92 87V28h136v59" fill="#f2ead3"/><path d="M84 28h152l-76-19z" fill="#c9b889"/>
    <rect x="140" y="40" width="40" height="40" rx="4" fill="#c93127"/><rect x="153" y="34" width="14" height="52" fill="#c93127"/>
    <path d="M20 91h280" stroke="#17364e" stroke-width="4"/>
    <path d="M25 90V70h53v20M247 90V70h53v20" fill="#8ba4ad"/>
    <path d="M28 70h47M250 70h47" stroke="#f2ead3" stroke-width="5"/>
    <circle cx="264" cy="32" r="12" fill="#6aa76d"/><path d="M264 18v-8M264 54v-8M250 32h-8M286 32h-8M254 22l-6-6M280 42l6 6M280 22l6-6M254 42l-6 6" stroke="#3f7445" stroke-width="3"/>
    <text x="20" y="24" font-family="DejaVu Sans Condensed" font-size="15" font-weight="bold" fill="#17364e">3,834 BEDS</text>`);
  return wrap(`${cloud}<circle cx="160" cy="60" r="35" fill="#d5a021"/><text x="145" y="70" font-family="DejaVu Serif" font-size="35" font-weight="bold" fill="#17364e">${id}</text>`);
}

function card(story, large, indexInRow, rowY) {
  const gap = 7;
  const width = large ? 331 : 196;
  const height = large ? 184 : 111;
  const x = 8 + indexInRow * (width + gap);
  const color = REGION_COLORS[story.region];
  const cls = large ? "card leadCard" : "card smallCard";
  return `<article class="${cls}" style="left:${x}px;top:${rowY}px;width:${width}px;height:${height}px;border-color:${color}">
    <div class="art ${large ? "artLead" : "artSmall"}">${scene(story.visual, story.id)}
      <span class="numBadge" style="background:${color}">${story.id}</span>
      <span class="artVerify">${verificationBadge(story.tier, !large)}</span>
    </div>
    <div class="cardText">
      <div class="kicker" style="color:${color}">${esc(story.city.toUpperCase())} · ${esc(story.region.toUpperCase())} — ${esc(story.field.toUpperCase())}</div>
      <h3>${esc(story.headline)}</h3>
      <p class="summary">${esc(story.summary)}</p>
      <p class="why"><b>WHY IT MATTERS</b> ${esc(story.why)}</p>
      <p class="source">${esc(story.source)} · ${story.utc} UTC</p>
    </div>
  </article>`;
}

function lonLatPoint(lon, lat) {
  return `${(lon + 180).toFixed(1)},${(90 - lat).toFixed(1)}`;
}

function landPoly(points) {
  return points.map(([lon, lat]) => lonLatPoint(lon, lat)).join(" ");
}

function mapSvg() {
  const continents = [
    { n: "North America", p: [[-168,65],[-160,70],[-145,70],[-135,68],[-124,72],[-110,73],[-95,75],[-82,73],[-70,65],[-58,60],[-52,55],[-60,50],[-69,45],[-75,40],[-80,35],[-82,30],[-80,25],[-85,22],[-91,20],[-96,18],[-101,21],[-106,25],[-111,29],[-116,33],[-121,39],[-125,46],[-130,55],[-141,60],[-151,58]] },
    { n: "Central America", p: [[-96,18],[-89,18],[-83,12],[-78,8],[-82,9],[-88,14],[-94,16]] },
    { n: "Greenland", p: [[-61,60],[-49,58],[-31,66],[-25,72],[-36,77],[-52,78],[-67,73],[-72,66]] },
    { n: "South America", p: [[-80,8],[-72,11],[-62,10],[-52,4],[-44,-2],[-35,-7],[-37,-14],[-41,-22],[-48,-28],[-55,-35],[-62,-41],[-67,-49],[-70,-55],[-74,-50],[-72,-40],[-70,-30],[-70,-20],[-75,-15],[-80,-8],[-84,0]] },
    { n: "Europe", p: [[-10,36],[-6,42],[0,45],[3,50],[8,55],[15,58],[25,65],[35,68],[45,65],[50,60],[45,55],[38,52],[32,48],[28,45],[23,40],[15,42],[8,38],[0,36]] },
    { n: "Africa", p: [[-17,15],[-12,25],[-5,32],[5,36],[15,34],[25,32],[32,29],[38,22],[43,15],[50,12],[48,7],[43,0],[40,-8],[36,-17],[32,-25],[27,-33],[20,-35],[15,-30],[12,-22],[8,-14],[2,-6],[-5,0],[-10,5],[-15,9]] },
    { n: "Asia", p: [[30,40],[35,45],[40,50],[50,55],[60,60],[70,67],[85,72],[100,74],[115,70],[130,68],[145,65],[160,60],[170,55],[175,50],[165,45],[155,42],[145,35],[140,30],[132,28],[126,33],[122,30],[118,24],[112,20],[108,14],[104,8],[100,5],[97,10],[93,18],[88,22],[82,28],[76,30],[72,24],[68,20],[66,28],[60,32],[52,35],[45,38],[38,36]] },
    { n: "India", p: [[72,28],[80,27],[86,22],[82,10],[77,6],[72,14],[69,22]] },
    { n: "Australia", p: [[112,-12],[125,-10],[142,-10],[153,-20],[151,-29],[143,-38],[132,-35],[120,-34],[112,-25],[109,-18]] }
  ];
  const islands = [
    [278,-1,11,3],[288,-4,12,3],[299,-4,11,3],[310,-3,9,3],[317,-2,8,3],[302,14,5,9],[319,38,5,10],[323,43,5,8],[347,-42,5,11],[351,-37,5,9],[95,18,5,4],[102,20,5,4]
  ];
  const offsets = {2:[-6,6],3:[6,4],4:[-10,-5],9:[9,4],11:[10,5],12:[-9,-5],13:[-8,-4]};
  const pins = STORIES.slice(0, 13).map((s) => {
    const [dx, dy] = offsets[s.id] || [0, 0];
    const x = s.lon + 180 + dx;
    const y = 90 - s.lat + dy;
    const c = REGION_COLORS[s.region];
    return `<g><circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#fff7e5" stroke-width="2"/><text x="${x}" y="${y + 2.7}" text-anchor="middle" font-family="DejaVu Sans Condensed" font-size="${s.id > 9 ? 7 : 8}" font-weight="bold" fill="#fff">${s.id}</text></g>`;
  }).join("");
  const graticule = [30,60,90,120,150].map((y) => `<path d="M0 ${y}H360" stroke="#375874" stroke-width=".55" opacity=".55"/>`).join("") + [30,60,90,120,150,180,210,240,270,300,330].map((x) => `<path d="M${x} 0V180" stroke="#375874" stroke-width=".55" opacity=".45"/>`).join("");
  const land = continents.map((c) => `<polygon points="${landPoly(c.p)}" fill="#e0d5b8" stroke="#f5edd8" stroke-width="1.2"/>`).join("");
  const islandShapes = islands.map(([x,y,w,h]) => `<ellipse cx="${x}" cy="${90-y}" rx="${w/2}" ry="${h/2}" fill="#e0d5b8" stroke="#f5edd8" stroke-width=".8"/>`).join("");
  return `<svg viewBox="0 0 360 180" class="mapSvg" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="180" fill="#173650"/>${graticule}${land}${islandShapes}<path d="M0 171c52-8 98 7 151 0s112-8 209 1v8H0z" fill="#e0d5b8" opacity=".9"/>${pins}</svg>`;
}

function sourceShort(source) {
  const first = source.split("·")[0].trim();
  return first
    .replace("Al Jazeera", "AJ")
    .replace("Africanews", "Africanews")
    .replace("Mexico News Daily", "MND")
    .replace("France24", "F24")
    .replace("Vatican News", "Vatican")
    .replace("Guardian", "Guardian")
    .replace("CNBC", "CNBC")
    .replace("ABC", "ABC")
    .replace("BBC", "BBC");
}

function listLine(story) {
  return `<div class="listLine"><span class="listNum">${story.id}</span><span class="listCity">${esc(story.city.toUpperCase())}</span><span class="listHead">${esc(story.headline)}</span><span class="listSource">${esc(sourceShort(story.source))}</span></div>`;
}

function buildList() {
  const compact = STORIES.slice(13);
  const left = compact.slice(0, 13).map(listLine).join("");
  const right = compact.slice(13).map(listLine).join("");
  return `<div class="compactList"><div class="listCol">${left}</div><div class="listCol">${right}</div></div>`;
}

function buildRegionChips() {
  const counts = new Map();
  for (const s of STORIES) counts.set(s.region, (counts.get(s.region) || 0) + 1);
  return Object.keys(REGION_COLORS).map((region) => `<span class="regionChip" style="background:${REGION_COLORS[region]}">${regionShort[region]} <b>${counts.get(region) || 0}</b></span>`).join("");
}

function buildStats() {
  return STATS.map((s) => `<div class="stat"><div class="statValue">${esc(s.value)}</div><div class="statLabel">${esc(s.label)}</div></div>`).join("");
}

function buildTimeline() {
  return `<span class="timeLabel">THE DAY IN UTC</span>` + TIMELINE.map((t) => `<span class="timeItem"><b>${esc(t.time)}</b> ${esc(t.text)}</span>`).join("");
}

function buildCards() {
  const leadY = 207;
  const smallY1 = 397;
  const smallY2 = 514;
  const leads = STORIES.slice(0, 3).map((s, i) => card(s, true, i, leadY)).join("");
  const row1 = STORIES.slice(3, 8).map((s, i) => card(s, false, i, smallY1)).join("");
  const row2 = STORIES.slice(8, 13).map((s, i) => card(s, false, i, smallY2)).join("");
  return leads + row1 + row2;
}

function buildLegend() {
  return Object.entries(REGION_COLORS).map(([region, color]) => `<span class="legendItem"><i style="background:${color}"></i>${esc(region)}</span>`).join("");
}

function buildHtml() {
  const fieldCount = new Set(STORIES.map((s) => s.field)).size;
  const regionCount = new Set(STORIES.map((s) => s.region)).size;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{box-sizing:border-box} html,body{margin:0;padding:0;width:1024px;height:1024px;overflow:hidden;background:#10243a}
    body{font-family:"DejaVu Sans Condensed","DejaVu Sans",Arial,sans-serif;color:#10243a}
    .page{position:relative;width:1024px;height:1024px;background:#f4efe3;overflow:hidden}
    .topline{position:absolute;left:0;top:0;width:1024px;height:18px;background:#10243a;color:#f7f0df;font-size:8.4px;letter-spacing:.8px;line-height:18px;padding:0 13px;display:flex;justify-content:space-between;font-weight:bold}
    .dateline{position:absolute;left:0;top:19px;width:1024px;text-align:center;font-family:"DejaVu Serif Condensed","DejaVu Serif",serif;font-size:48px;line-height:52px;font-weight:bold;letter-spacing:-1px;color:#111f31}
    .kickerTop{position:absolute;left:0;top:72px;width:1024px;text-align:center;font-family:"DejaVu Serif Condensed","DejaVu Serif",serif;font-size:14.5px;font-style:italic;color:#b92e2e;white-space:nowrap}
    .regions{position:absolute;left:8px;top:97px;width:1008px;height:22px;display:grid;grid-template-columns:repeat(9,1fr);gap:2px}
    .regionChip{color:#fff;font-size:8.3px;line-height:22px;text-align:center;font-weight:bold;letter-spacing:.25px;border:1px solid rgba(16,36,58,.55);white-space:nowrap;overflow:hidden}
    .timeline{position:absolute;left:8px;top:123px;width:1008px;height:24px;background:#102b46;color:#f8f0dd;border:1px solid #10243a;display:flex;align-items:center;overflow:hidden;font-size:8.3px}
    .timeLabel{color:#fff;background:#b92e2e;font-weight:bold;padding:0 8px;line-height:24px;margin-right:7px;letter-spacing:.3px;flex:none}
    .timeItem{white-space:nowrap;margin-right:10px}.timeItem b{color:#f2c14f;margin-right:3px}
    .stats{position:absolute;left:8px;top:151px;width:1008px;height:49px;background:#fff9ea;border-top:2px solid #10243a;border-bottom:2px solid #10243a;display:grid;grid-template-columns:repeat(6,1fr)}
    .stat{padding:4px 8px;border-right:1px solid #c8bda5;min-width:0}.stat:last-child{border-right:0}.statValue{font-family:"DejaVu Serif Condensed","DejaVu Serif",serif;font-size:25px;line-height:25px;font-weight:bold;color:#b92e2e}.statLabel{font-size:7.9px;line-height:9px;color:#26384d;padding-top:2px}
    .card{position:absolute;background:#fffaf0;border:1.5px solid #10243a;box-shadow:2px 2px 0 rgba(16,36,58,.16);overflow:hidden}
    .art{position:relative;overflow:hidden;border-bottom:1px solid #10243a}.artLead{height:63px}.artSmall{height:32px}.sceneSvg{display:block;width:100%;height:100%}
    .numBadge{position:absolute;left:5px;top:5px;width:24px;height:24px;border-radius:50%;color:#fff;border:2px solid #fff8e8;font-size:11px;line-height:21px;text-align:center;font-weight:bold;box-shadow:0 1px 2px rgba(0,0,0,.3)}
    .smallCard .numBadge{width:19px;height:19px;font-size:9px;line-height:16px;left:4px;top:4px;border-width:1.5px}
    .artVerify{position:absolute;right:4px;top:4px}.verify{display:inline-block;color:#fff;font-size:7.2px;font-weight:bold;letter-spacing:.35px;padding:2px 5px;border:1px solid rgba(255,255,255,.75)}.verifySmall{font-size:5.9px;padding:1.5px 4px}
    .leadCard .cardText{padding:5px 8px 4px}.smallCard .cardText{padding:2px 6px 12px}
    .kicker{font-size:7px;font-weight:bold;letter-spacing:.4px;line-height:9px;white-space:nowrap;overflow:hidden}.smallCard .kicker{font-size:5.9px;line-height:7px}
    h3{font-family:"DejaVu Serif Condensed","DejaVu Serif",serif;margin:1px 0 2px;color:#111f31;font-weight:bold;overflow:hidden}.leadCard h3{font-size:17px;line-height:17px;height:34px}.smallCard h3{font-size:10.3px;line-height:10.4px;height:21px;margin-bottom:1px}
    .summary{margin:0;color:#26384d;overflow:hidden}.leadCard .summary{font-size:8.45px;line-height:10.2px;height:30px}.smallCard .summary{font-size:6.8px;line-height:7.8px;height:16px}
    .why{margin:2px 0 0;color:#b92e2e;overflow:hidden}.leadCard .why{font-size:7.7px;line-height:9.1px;height:18px}.smallCard .why{font-size:6.15px;line-height:7.1px;height:14px;margin-top:1px}.why b{font-weight:bold;letter-spacing:.2px}
    .source{position:absolute;left:8px;right:8px;bottom:3px;margin:0;font-size:6.3px;color:#66707a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.smallCard .source{left:6px;right:6px;font-size:5.4px;bottom:2px}
    .bottomHead{position:absolute;top:633px;height:20px;border-bottom:2px solid #10243a;font-family:"DejaVu Serif Condensed","DejaVu Serif",serif;font-size:16px;font-weight:bold;color:#10243a;line-height:20px}
    .mapHead{left:8px;width:321px}.listHeadBar{left:337px;width:679px;text-align:right;font-family:"DejaVu Sans Condensed","DejaVu Sans",sans-serif;font-size:8.5px;letter-spacing:.35px;color:#b92e2e;font-weight:bold}
    .mapPanel{position:absolute;left:8px;top:656px;width:321px;height:224px;background:#102b46;border:1.5px solid #10243a;overflow:hidden}.mapSvg{display:block;width:321px;height:188px}.mapLegend{height:36px;background:#f4efe3;border-top:1px solid #10243a;padding:4px 5px;display:grid;grid-template-columns:repeat(3,1fr);gap:1px 5px}.legendItem{font-size:6.2px;line-height:8px;white-space:nowrap;color:#26384d}.legendItem i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:3px;border:1px solid #fff}
    .compactList{position:absolute;left:337px;top:656px;width:679px;height:224px;background:#fffaf0;border:1.5px solid #10243a;display:grid;grid-template-columns:1fr 1fr;overflow:hidden}.listCol{padding:3px 5px 2px 6px;border-right:1px solid #c8bda5}.listCol:last-child{border-right:0}
    .listLine{height:16.5px;display:flex;align-items:center;border-bottom:1px dotted #c9c0ad;font-size:7.7px;line-height:16px;white-space:nowrap;min-width:0}.listLine:last-child{border-bottom:0}.listNum{color:#b92e2e;font-weight:bold;width:20px;flex:none}.listCity{font-weight:bold;color:#10243a;width:67px;flex:none;overflow:hidden}.listHead{color:#2b3e52;overflow:hidden;text-overflow:ellipsis;flex:1;padding-right:4px}.listSource{color:#68717b;font-size:6.5px;text-align:right;flex:none;max-width:60px;overflow:hidden}
    .dateCheck{position:absolute;left:8px;top:887px;width:1008px;height:33px;background:#fff1e6;border:1.5px solid #b92e2e;padding:4px 8px;display:flex;align-items:center}.dateLabel{background:#b92e2e;color:#fff;font-size:8px;font-weight:bold;padding:3px 6px;margin-right:8px;flex:none}.dateItems{font-size:7.4px;line-height:11px;color:#442b28}.dateItems b{color:#b92e2e}
    .sure{position:absolute;left:8px;top:925px;width:1008px;height:26px;background:#102b46;color:#f7f0df;display:flex;align-items:center;padding:0 8px;font-size:7.5px;white-space:nowrap}.sure .verify{margin-right:5px}.sure span{margin-right:11px}
    .footer{position:absolute;left:8px;top:956px;width:1008px;height:58px;background:#10243a;color:#f7f0df;padding:7px 12px}.footerMain{text-align:center;font-family:"DejaVu Serif Condensed","DejaVu Serif",serif;font-size:13px;font-style:italic;line-height:19px}.footerSources{text-align:center;font-size:7.4px;line-height:12px;color:#c9d1d8}.footerTiny{text-align:center;font-size:6.5px;line-height:10px;color:#8fa1b2}
  </style></head><body><div class="page">
    <div class="topline"><span>THE WORLD IN ONE DAY · THURSDAY</span><span>${STORIES.length} DATED STORIES · ${regionCount} REGIONS · ${fieldCount} FIELDS · ALL FROM 03 DECEMBER 2026</span></div>
    <div class="dateline">03 December 2026</div>
    <div class="kickerTop">Kyiv mall strike kills five · Huang concedes Nvidia chip smuggling · strongest El Niño pushes November past 2°C</div>
    <div class="regions">${buildRegionChips()}</div>
    <div class="timeline">${buildTimeline()}</div>
    <div class="stats">${buildStats()}</div>
    ${buildCards()}
    <div class="bottomHead mapHead">Where it happened <span style="font-family:'DejaVu Sans Condensed';font-size:7.5px;color:#66707a">pins = story cards 1–13</span></div>
    <div class="bottomHead listHeadBar">ALSO ON 03 DECEMBER — 25 MORE DATED STORIES · EVERY ITEM SOURCED</div>
    <div class="mapPanel">${mapSvg()}<div class="mapLegend">${buildLegend()}</div></div>
    ${buildList()}
    <div class="dateCheck"><span class="dateLabel">DATE CHECK — EXCLUDED</span><div class="dateItems">${EXCLUDED.map((x) => `<b>${esc(x.slice(0,6))}</b>${esc(x.slice(6))}`).join(" &nbsp;·&nbsp; ")}</div></div>
    <div class="sure"><span><span class="verify" style="background:${tierColor.CONFIRMED}">CONFIRMED</span>2+ independent outlets</span><span><span class="verify" style="background:${tierColor.OFFICIAL}">OFFICIAL</span>on-the-record authority</span><span><span class="verify" style="background:${tierColor.REPORTED}">REPORTED</span>single wire or newsroom</span><span><span class="verify" style="background:${tierColor.CLAIM}">CLAIM</span>one side's account</span></div>
    <div class="footer"><div class="footerMain">Compiled after the day ended in UTC · Pictures drawn in code, not photos · No speculation shown as fact</div><div class="footerSources">Sources: BBC · Guardian · Al Jazeera · CNBC · France24 · ABC · Africanews · Mexico News Daily · Vatican News · official records</div><div class="footerTiny">Original vector scenes and simplified hand-authored map · times are first UTC reports used in this edition</div></div>
  </div></body></html>`;
}

writeFileSync(htmlPath, buildHtml());
execFileSync(chrome, [
  "--headless",
  "--no-sandbox",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "--window-size=1024,1146",
  "--virtual-time-budget=1200",
  `--screenshot=${shotPath}`,
  `file://${htmlPath}`
], { stdio: ["ignore", "ignore", "pipe"] });

const python = String.raw`
from PIL import Image
import sys, os
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
if im.width < 1024 or im.height < 1024:
    raise SystemExit(f'screenshot too small: {im.size}')
im.crop((0, 0, 1024, 1024)).save(dst, 'JPEG', quality=82, optimize=True, progressive=False, subsampling=1, dpi=(96,96))
print(dst, os.path.getsize(dst), 'bytes')
`;
execFileSync("python3", ["-c", python, shotPath, outPath], { stdio: "inherit" });
console.log(`rendered ${outPath} (${statSync(outPath).size} bytes)`);
