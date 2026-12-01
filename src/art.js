const wrap = (id, bg, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="${id.replaceAll("-", " ")} illustration"><defs><filter id="shadow-${id}" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="12" stdDeviation="9" flood-color="#304b3b" flood-opacity=".16"/></filter><linearGradient id="shine-${id}" x2=".8" y2="1"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#385144" stop-opacity=".16"/></linearGradient><radialGradient id="bubble-${id}" cx=".34" cy=".25" r=".78"><stop stop-color="#ffbca8"/><stop offset=".52" stop-color="#ef927b"/><stop offset=".84" stop-color="#d87862"/><stop offset="1" stop-color="#bc6855"/></radialGradient></defs><rect width="400" height="300" fill="${bg}"/>${body}</svg>`;
const rect = (x, y, w, h, r, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const circle = (x, y, r, fill, extra = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
export function artwork(id, bg) {
  let b = "";
  const shadow = `filter="url(#shadow-${id})"`;
  if (id === "bubble-pop") {
    b = `<g transform="translate(200 150) rotate(-12) translate(-200 -150)" ${shadow}>${rect(98, 47, 204, 207, 32, "#e99781")}${rect(104, 51, 192, 195, 28, "#f4a18b")}`;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        const x = 130 + c * 46,
          y = 81 + r * 47;
        b +=
          circle(x, y, 19, "#c97662") +
          circle(x, y - 1, 17, `url(#bubble-${id})`) +
          `<path d="M${x - 10} ${y - 7}q6-8 14-5" fill="none" stroke="#ffd3c3" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
      }
    b += "</g>";
  }
  if (id === "water-sort") {
    b = `<ellipse cx="200" cy="242" rx="117" ry="15" fill="#557c6c" opacity=".09"/>`;
    ["#ef9f87", "#e7bc61", "#88b5ac"].forEach((col, i) => {
      const x = 104 + i * 76,
        y = 55 + (i === 1 ? -10 : 10);
      b += `<g transform="rotate(${i === 0 ? -10 : i === 2 ? 10 : 0} ${x + 22} 200)" ${shadow}>${rect(x, y, 48, 173, 22, "#ffffff66", 'stroke="#ffffff" stroke-width="3"')}${rect(x + 6, y + 60, 36, 106, 16, col)}${rect(x + 6, y + 60, 36, 38, 1, ["#88b5ac", "#ef9f87", "#e7bc61"][i])}${rect(x + 10, y + 12, 5, 132, 2, "#ffffff66")}${rect(x - 5, y - 2, 58, 8, 4, "#e8f6ef", 'stroke="#fff" stroke-width="2"')}</g>`;
    });
  }
  if (id === "sand-garden") {
    b = `<path d="M0 240 Q90 220 156 146Q185 120 211 165Q270 215 400 213V300H0Z" fill="#dca766"/><path d="M0 264Q88 247 160 175Q185 145 214 186Q300 250 400 234V300H0Z" fill="#eac09a"/><path d="M0 280Q88 275 164 207Q186 180 214 218Q290 271 400 260V300H0Z" fill="#abbaa0"/><path d="M0 298Q100 294 175 240Q191 226 214 248Q280 291 400 282V300H0Z" fill="#839f8c"/>`;
    for (let i = 0; i < 85; i++) {
      const x = 181 + Math.sin(i * 17) * 8,
        y = 28 + ((i * 17) % 129);
      b += circle(x, y, 1.3, "#b68c55");
    }
    b += `<path d="M151 32q28-18 60 0" fill="none" stroke="#b6905f" stroke-width="2" stroke-dasharray="3 5"/>`;
  }
  if (id === "jelly-squish") {
    b = `<ellipse cx="203" cy="239" rx="97" ry="17" fill="#817098" opacity=".12"/><path d="M100 191C76 153 112 112 126 84C153 28 196 76 223 67C277 47 307 95 289 134C274 165 331 195 289 220C252 245 128 240 100 191Z" fill="#b7a1d8" ${shadow}/><path d="M100 191C76 153 112 112 126 84C153 28 196 76 223 67C277 47 307 95 289 134C274 165 331 195 289 220C252 245 128 240 100 191Z" fill="url(#shine-${id})"/><path d="M137 109q10-25 28-17" stroke="#efe4ff" stroke-width="12" opacity=".7" stroke-linecap="round" fill="none"/>${circle(174, 164, 5, "#5b4c72")}${circle(222, 164, 5, "#5b4c72")}<path d="M191 180q8 8 16 0" fill="none" stroke="#5b4c72" stroke-width="3" stroke-linecap="round"/>`;
  }
  if (id === "tile-garden") {
    b = `<g transform="translate(200 150) rotate(-10) translate(-200 -150)" ${shadow}>${rect(91, 42, 218, 218, 25, "#b9c4a4")}`;
    [2, 4, 8, 4, 8, 16, 16, 32, 64].forEach((v, i) => {
      const x = 103 + (i % 3) * 68,
        y = 54 + Math.floor(i / 3) * 68;
      b +=
        rect(
          x,
          y,
          61,
          61,
          12,
          ["#f0f0dd", "#dde6c4", "#b3c996", "#91b187", "#729876"][
            Math.log2(v) % 5
          ],
        ) +
        `<text x="${x + 30}" y="${y + 39}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="25" fill="#425b3f">${v}</text>`;
    });
    b += "</g>";
  }
  if (id === "fruit-slice") {
    b = `<g transform="rotate(-22 200 150)" ${shadow}><path d="M94 131A107 107 0 0 0 308 131Z" fill="#7caa78"/><path d="M101 131A100 100 0 0 0 301 131Z" fill="#e9edb6"/><path d="M109 131A92 92 0 0 0 293 131Z" fill="#ec8c7f"/>`;
    for (let i = 0; i < 7; i++)
      b += `<ellipse cx="${140 + i * 20}" cy="${158 + Math.sin((i / 6) * Math.PI) * 37}" rx="2.8" ry="5.5" fill="#6e5550" transform="rotate(${i * 17 - 50} ${140 + i * 20} ${158 + Math.sin((i / 6) * Math.PI) * 37})"/>`;
    b += `</g>${circle(282, 72, 27, "#efb457", shadow)}<path d="m265 53q13-32 29-12q-4 22-29 12" fill="#86a574"/><path d="M59 212 338 69" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>${circle(88, 70, 5, "#edb977")}${circle(320, 222, 7, "#edb977")}`;
  }
  if (id === "clean-slate") {
    b = `<g ${shadow}>${rect(90, 42, 220, 216, 27, "#f4f6e9")}${rect(101, 53, 198, 194, 19, "#b1ced3")}<path d="M101 192q48-91 104-16q47-62 94-10v62q0 19-19 19H120q-19 0-19-19Z" fill="#7caa90"/>${circle(253, 105, 29, "#f2d289")}<path d="M104 59h183q12 0 12 14v13L120 247q-19 0-19-20V73Z" fill="#96aeb8"/><path d="M104 118 177 55M104 165 229 55M104 212 281 55" stroke="#c0d0d5" stroke-width="2" opacity=".5"/></g><g transform="rotate(-35 203 141)" ${shadow}>${rect(168, 116, 84, 51, 14, "#e3bb69")}${rect(168, 112, 84, 39, 12, "#ffe2a0")}${circle(187, 128, 3, "#eac477")}${circle(228, 134, 4, "#eac477")}</g>`;
  }
  if (id === "domino-flow") {
    b = `<g transform="translate(200 155) rotate(-15) translate(-200 -155)">`;
    for (let i = 0; i < 9; i++) {
      const x = 69 + i * 30,
        y = 141 + Math.sin(i * 0.6) * 45;
      b += `<g transform="rotate(${i < 4 ? -67 + i * 14 : 0} ${x} ${y + 30})" ${shadow}>${rect(x - 9, y - 40, 23, 76, 5, ["#cb9b80", "#ba7d68", "#deae8d"][i % 3])}${rect(x - 9, y - 40, 18, 70, 4, ["#edc4a5", "#dda289", "#f1cfad"][i % 3])}<path d="M${x - 6} ${y - 6}h12" stroke="#b98268" stroke-width="1.5"/>${circle(x, y - 24, 2, "#a1725c")}${circle(x, y + 10, 2, "#a1725c")}</g>`;
    }
    b += "</g>";
  }
  if (id === "ripple-pond") {
    b = `<ellipse cx="196" cy="151" rx="135" ry="88" fill="none" stroke="#b5d5c6" stroke-width="2"/><ellipse cx="196" cy="151" rx="98" ry="60" fill="none" stroke="#abd0be" stroke-width="2"/><ellipse cx="196" cy="151" rx="59" ry="34" fill="none" stroke="#9cc7b4" stroke-width="2"/>`;
    [
      [171, 140, 30],
      [253, 196, -35],
    ].forEach(([x, y, r]) => {
      b += `<g transform="translate(${x} ${y}) rotate(${r})" ${shadow}><path d="M-26 0q-34-33-31 0q-3 33 31 0" fill="#f2ecd7"/><ellipse rx="37" ry="16" fill="#fff8e4"/><ellipse cx="8" cy="-1" rx="14" ry="14" fill="#e68e6f"/><ellipse cx="-18" cy="-2" rx="8" ry="12" fill="#e68e6f"/>${circle(28, -5, 2, "#425f54")}</g>`;
    });
    b += `<path d="M117 59a36 36 0 1 0 10 14l-27 9Z" fill="#81ad8e"/><path d="M96 82 84 98m12-16-29 1" stroke="#679779" stroke-width="2"/>`;
  }
  if (id === "soft-spin") {
    b = `<g transform="translate(200 150) rotate(-15)" ${shadow}>`;
    for (let i = 0; i < 3; i++)
      b += `<g transform="rotate(${i * 120})">${rect(-29, -93, 58, 100, 29, "#a5aad2")}${circle(0, -87, 43, "#a5aad2")}${circle(0, -87, 30, "#7e87b0")}${circle(0, -87, 23, "#cbd0e7")}${circle(0, -87, 14, "#e3e5f2")}</g>`;
    b += `${circle(0, 0, 42, "#b6bcdc")}${circle(0, 0, 29, "#d8dcef")}${circle(0, 0, 24, "url(#shine-soft-spin)")}</g><path d="M293 70q46 35 36 83M101 221q-38-29-35-75" fill="none" stroke="#adb4d0" stroke-width="2" stroke-linecap="round"/>`;
  }
  return wrap(id, bg, b);
}
