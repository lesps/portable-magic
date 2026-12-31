// Transcribed by hand from published tables, never generated, so the tests check derive.js against something independent.
// Pips: Book T (The Equinox I:8, 1912). Format: card | sign | decan ruler | title
export const PIPS = `
wands-2|Aries|Mars|Dominion
wands-3|Aries|Sun|Established Strength
wands-4|Aries|Venus|Perfected Work
wands-5|Leo|Saturn|Strife
wands-6|Leo|Jupiter|Victory
wands-7|Leo|Mars|Valor
wands-8|Sagittarius|Mercury|Swiftness
wands-9|Sagittarius|Moon|Great Strength
wands-10|Sagittarius|Saturn|Oppression
cups-2|Cancer|Venus|Love
cups-3|Cancer|Mercury|Abundance
cups-4|Cancer|Moon|Blended Pleasure
cups-5|Scorpio|Mars|Loss in Pleasure
cups-6|Scorpio|Sun|Pleasure
cups-7|Scorpio|Venus|Illusionary Success
cups-8|Pisces|Saturn|Abandoned Success
cups-9|Pisces|Jupiter|Material Happiness
cups-10|Pisces|Mars|Perfected Success
swords-2|Libra|Moon|Peace Restored
swords-3|Libra|Saturn|Sorrow
swords-4|Libra|Jupiter|Rest from Strife
swords-5|Aquarius|Venus|Defeat
swords-6|Aquarius|Mercury|Earned Success
swords-7|Aquarius|Moon|Unstable Effort
swords-8|Gemini|Jupiter|Shortened Force
swords-9|Gemini|Mars|Despair and Cruelty
swords-10|Gemini|Sun|Ruin
pentacles-2|Capricorn|Jupiter|Harmonious Change
pentacles-3|Capricorn|Mars|Material Works
pentacles-4|Capricorn|Sun|Earthly Power
pentacles-5|Taurus|Mercury|Material Trouble
pentacles-6|Taurus|Moon|Material Success
pentacles-7|Taurus|Saturn|Success Unfulfilled
pentacles-8|Virgo|Sun|Prudence
pentacles-9|Virgo|Venus|Material Gain
pentacles-10|Virgo|Mercury|Wealth`.trim().split('\n').map(l => l.split('|'));

// Trumps: Golden Dawn attributions. number | name | letter | attribution
export const TRUMPS = `
0|The Fool|Aleph|Air
1|The Magician|Beth|Mercury
2|The High Priestess|Gimel|Moon
3|The Empress|Daleth|Venus
4|The Emperor|Heh|Aries
5|The Hierophant|Vav|Taurus
6|The Lovers|Zayin|Gemini
7|The Chariot|Cheth|Cancer
8|Strength|Teth|Leo
9|The Hermit|Yod|Virgo
10|Wheel of Fortune|Kaph|Jupiter
11|Justice|Lamed|Libra
12|The Hanged Man|Mem|Water
13|Death|Nun|Scorpio
14|Temperance|Samekh|Sagittarius
15|The Devil|Ayin|Capricorn
16|The Tower|Peh|Mars
17|The Star|Tzaddi|Aquarius
18|The Moon|Qoph|Pisces
19|The Sun|Resh|Sun
20|Judgement|Shin|Fire
21|The World|Tav|Saturn`.trim().split('\n').map(l => l.split('|'));

// Tyson's appendix (Portable Magic, 2006): number | name | letter | attribution, only where it differs.
export const TYSON = `
1|The High Priestess|Beth|Moon
2|The Magician|Gimel|Mercury
7|Temperance|Cheth|Cancer
10|Wheel of Fortune|Kaph|Sun
14|The Chariot|Samekh|Sagittarius
19|The Sun|Resh|Jupiter`.trim().split('\n').map(l => l.split('|'));

// Courts: card | element pair | from 20 degrees of | to 20 degrees of (Book T degrees, Tyson's rank mapping)
export const COURTS = `
wands-king|Fire of Fire|Scorpio|Sagittarius
wands-queen|Water of Fire|Pisces|Aries
wands-knight|Air of Fire|Cancer|Leo
cups-king|Fire of Water|Aquarius|Pisces
cups-queen|Water of Water|Gemini|Cancer
cups-knight|Air of Water|Libra|Scorpio
swords-king|Fire of Air|Taurus|Gemini
swords-queen|Water of Air|Virgo|Libra
swords-knight|Air of Air|Capricorn|Aquarius
pentacles-king|Fire of Earth|Leo|Virgo
pentacles-queen|Water of Earth|Sagittarius|Capricorn
pentacles-knight|Air of Earth|Aries|Taurus`.trim().split('\n').map(l => l.split('|'));

export const PAGES = {
  'wands-page': ['Earth of Fire', ['Cancer', 'Leo', 'Virgo']],
  'cups-page': ['Earth of Water', ['Libra', 'Scorpio', 'Sagittarius']],
  'swords-page': ['Earth of Air', ['Capricorn', 'Aquarius', 'Pisces']],
  'pentacles-page': ['Earth of Earth', ['Aries', 'Taurus', 'Gemini']],
};

// The seven columns of the 3 by 7 trump grid, as listed by three writers who use Strength 8 and Justice 11
// (Two Wander, Jack of Wands, Hermit's Mirror).
export const COLUMNS = `
The Magician|Strength|The Devil
The High Priestess|The Hermit|The Tower
The Empress|Wheel of Fortune|The Star
The Emperor|Justice|The Moon
The Hierophant|The Hanged Man|The Sun
The Lovers|Death|Judgement
The Chariot|Temperance|The World`.trim().split('\n').map(l => l.split('|'));

// Michael Dummett's last segment of the early Italian trump order.
export const LAST_SEGMENT = ['The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'The World', 'Judgement'];

// Read from chapter 19 of Portable Magic: card | decan ruler | sign | Sephirah
export const BOOK_PIPS = `
wands-2|Mars|Aries|Chokmah
wands-3|Sun|Aries|Binah
wands-4|Venus|Aries|Chesed
wands-5|Saturn|Leo|Geburah
wands-6|Jupiter|Leo|Tiphareth
wands-7|Mars|Leo|Netzach
wands-8|Mercury|Sagittarius|Hod
wands-9|Moon|Sagittarius|Yesod
wands-10|Saturn|Sagittarius|Malkuth
cups-2|Venus|Cancer|Chokmah
cups-3|Mercury|Cancer|Binah
cups-4|Moon|Cancer|Chesed
cups-5|Mars|Scorpio|Geburah
cups-6|Sun|Scorpio|Tiphareth
cups-7|Venus|Scorpio|Netzach
cups-8|Saturn|Pisces|Hod
cups-9|Jupiter|Pisces|Yesod
cups-10|Mars|Pisces|Malkuth
swords-2|Moon|Libra|Chokmah
swords-3|Saturn|Libra|Binah
swords-4|Jupiter|Libra|Chesed
swords-5|Venus|Aquarius|Geburah
swords-6|Mercury|Aquarius|Tiphareth
swords-7|Moon|Aquarius|Netzach
swords-8|Jupiter|Gemini|Hod
swords-9|Mars|Gemini|Yesod
swords-10|Sun|Gemini|Malkuth
pentacles-2|Jupiter|Capricorn|Chokmah
pentacles-3|Mars|Capricorn|Binah
pentacles-4|Sun|Capricorn|Chesed
pentacles-5|Mercury|Taurus|Geburah
pentacles-6|Moon|Taurus|Tiphareth
pentacles-7|Saturn|Taurus|Netzach
pentacles-8|Sun|Virgo|Hod
pentacles-9|Venus|Virgo|Yesod
pentacles-10|Mercury|Virgo|Malkuth`.trim().split('\n').map(l => l.split('|'));

// Copied by hand from chapters 8 and 9 of Portable Magic: card | element pair | first sign | last sign.
// Pages are printed as 5 degrees of the first sign to 5 degrees of the sign after the last.
export const BOOK_COURTS = [
  ...COURTS,
  ['wands-page', 'Earth of Fire', 'Cancer', 'Virgo'],
  ['cups-page', 'Earth of Water', 'Aries', 'Gemini'],
  ['swords-page', 'Earth of Air', 'Capricorn', 'Pisces'],
  ['pentacles-page', 'Earth of Earth', 'Libra', 'Sagittarius'],
];

// Cards whose stated use in chapter 19 is a benefit to the person using them.
export const BOOK_FAVORABLE = ['wands-2', 'wands-3', 'wands-4', 'wands-6', 'wands-7', 'wands-9', 'cups-2', 'cups-3', 'cups-4', 'cups-6', 'cups-9', 'cups-10', 'swords-2', 'swords-4', 'swords-6', 'pentacles-2', 'pentacles-3', 'pentacles-4', 'pentacles-6', 'pentacles-8', 'pentacles-9', 'pentacles-10'];
