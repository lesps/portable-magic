// Signs of the Sun, Moon and five planets on a date, worked out on the device. Method: Paul Schlyter, "How to compute planetary positions".
const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const R = Math.PI / 180, rev = x => ((x % 360) + 360) % 360, sin = x => Math.sin(x * R), cos = x => Math.cos(x * R), atan2 = (y, x) => rev(Math.atan2(y, x) / R);
// [N, i, w, a, e, M] at 2000 Jan 0.0 and their change per day.
const EL = {
  Mercury: [48.3313, 3.24587e-5, 7.0047, 5e-8, 29.1241, 1.01444e-5, 0.387098, 0, 0.205635, 5.59e-10, 168.6562, 4.0923344368],
  Venus: [76.6799, 2.4659e-5, 3.3946, 2.75e-8, 54.891, 1.38374e-5, 0.72333, 0, 0.006773, -1.302e-9, 48.0052, 1.6021302244],
  Mars: [49.5574, 2.11081e-5, 1.8497, -1.78e-8, 286.5016, 2.92961e-5, 1.523688, 0, 0.093405, 2.516e-9, 18.6021, 0.5240207766],
  Jupiter: [100.4542, 2.76854e-5, 1.303, -1.557e-7, 273.8777, 1.64505e-5, 5.20256, 0, 0.048498, 4.469e-9, 19.895, 0.0830853001],
  Saturn: [113.6634, 2.3898e-5, 2.4886, -1.081e-7, 339.3939, 2.97661e-5, 9.55475, 0, 0.055546, -9.499e-9, 316.967, 0.0334442282],
  Moon: [125.1228, -0.0529538083, 5.1454, 0, 318.0634, 0.1643573223, 60.2666, 0, 0.0549, 0, 115.3654, 13.0649929509],
  Sun: [0, 0, 0, 0, 282.9404, 4.70935e-5, 1, 0, 0.016709, -1.151e-9, 356.047, 0.9856002585],
};
function orbit(name, d) {
  const [N, dN, i, di, w, dw, a, , e0, de, M0, dM] = EL[name], n = N + dN * d, inc = i + di * d, om = w + dw * d, e = e0 + de * d, M = rev(M0 + dM * d);
  let E = M + (e / R) * sin(M) * (1 + e * cos(M));
  for (let k = 0; k < 8; k++) E -= (E - (e / R) * sin(E) - M) / (1 - e * cos(E));
  const xv = a * (cos(E) - e), yv = a * Math.sqrt(1 - e * e) * sin(E), v = atan2(yv, xv), r = Math.hypot(xv, yv), u = v + om;
  const x = r * (cos(n) * cos(u) - sin(n) * sin(u) * cos(inc)), y = r * (sin(n) * cos(u) + cos(n) * sin(u) * cos(inc)), z = r * sin(u) * sin(inc);
  return { M, N: n, w: om, r, x, y, z, lon: atan2(y, x), lat: Math.atan2(z, Math.hypot(x, y)) / R };
}
export function longitudes(date) {
  const d = date.getTime() / 864e5 - 10956, sun = orbit('Sun', d), Ms = sun.M, m = orbit('Moon', d), Mj = rev(EL.Jupiter[10] + EL.Jupiter[11] * d), Mt = rev(EL.Saturn[10] + EL.Saturn[11] * d);
  const L = rev(m.N + m.w + m.M), D = L - rev(sun.w + Ms), F = L - m.N, Mm = m.M;
  const out = { Sun: sun.lon, Moon: rev(m.lon - 1.274 * sin(Mm - 2 * D) + 0.658 * sin(2 * D) - 0.186 * sin(Ms) - 0.059 * sin(2 * Mm - 2 * D) - 0.057 * sin(Mm - 2 * D + Ms) + 0.053 * sin(Mm + 2 * D)
    + 0.046 * sin(2 * D - Ms) + 0.041 * sin(Mm - Ms) - 0.035 * sin(D) - 0.031 * sin(Mm + Ms) - 0.015 * sin(2 * F - 2 * D) + 0.011 * sin(Mm - 4 * D)) };
  for (const p of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) {
    const h = orbit(p, d); let { lon } = h;
    if (p === 'Jupiter') lon += -0.332 * sin(2 * Mj - 5 * Mt - 67.6) - 0.056 * sin(2 * Mj - 2 * Mt + 21) + 0.042 * sin(3 * Mj - 5 * Mt + 21) - 0.036 * sin(Mj - 2 * Mt) + 0.022 * cos(Mj - Mt) + 0.023 * sin(2 * Mj - 3 * Mt + 52) - 0.016 * sin(Mj - 5 * Mt - 69);
    if (p === 'Saturn') lon += 0.812 * sin(2 * Mj - 5 * Mt - 67.6) - 0.229 * cos(2 * Mj - 4 * Mt - 2) + 0.119 * sin(Mj - 2 * Mt - 3) + 0.046 * sin(2 * Mj - 6 * Mt - 69) + 0.014 * sin(Mj - 3 * Mt + 32);
    out[p] = atan2(h.r * sin(lon) * cos(h.lat) + sun.r * sin(sun.lon), h.r * cos(lon) * cos(h.lat) + sun.r * cos(sun.lon));
  }
  return out;
}
export const signOf = lon => SIGNS[Math.floor(rev(lon) / 30)];
const MARGIN = 0.1; // degrees: closer than this to a border, don't trust the sign

// For a birth date with no time: every sign each planet touches that day, anywhere on Earth (UTC-12 to UTC+14 unless an offset is given).
export function chart(day, { hour, offset } = {}) {
  const start = Date.parse(`${day}T00:00:00Z`), h = (from, to) => [start + from * 36e5, start + to * 36e5];
  const [a, b] = hour !== undefined && offset !== undefined ? h(hour - offset, hour - offset) : offset !== undefined ? h(-offset, 24 - offset) : h(-14, 36);
  const signs = {};
  for (let t = a; ; t = Math.min(t + 36e5, b)) {
    for (const [p, lon] of Object.entries(longitudes(new Date(t)))) for (const x of [-MARGIN, MARGIN]) (signs[p] ??= new Set()).add(signOf(lon + x));
    if (t >= b) break;
  }
  return Object.fromEntries(Object.entries(signs).map(([p, s]) => [p, [...s]]));
}
