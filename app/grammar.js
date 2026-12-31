// The shape of every ritual. This text is shown on the rules page and also compiled into the test for a well-formed layout, so the two can't drift apart.
// Lower case is built from other lines. CAPITALS are cards laid down. | or, ? optional, + one or more, * any number, {1,3} one to three.
export const GRAMMAR = `
ritual   = happen | charm | reach | spirit | clear
happen   = altar you ring planets? triangle steps
charm    = altar you ring planets? triangle packet
reach    = altar you ring PLANET{7} triangle COURT
spirit   = altar MOVED ring PLANET{3} triangle NUMBER
clear    = altar you ring TEN{4}
altar    = ACE{4}
you      = COURT* YOU
ring     = ZODIAC{12}
planets  = PLANET{1,7}
triangle = FOOL HANGED JUDGEMENT
steps    = packet | COURT+
packet   = NUMBER{1,3} COURT*`.trim();

const RULES = Object.fromEntries(GRAMMAR.split('\n').map(l => l.split(/\s+=\s+/)));
const LETTER = { ACE: 'a', COURT: 'k', YOU: 'y', MOVED: 'm', ZODIAC: 'z', PLANET: 'p', FOOL: 'f', HANGED: 'h', JUDGEMENT: 'j', NUMBER: 'n', TEN: 't' };

// No line refers back to itself, so the whole grammar unfolds into one regular expression.
export function compile(name) {
  const expand = body => body.split('|').map(alt => alt.trim().split(/\s+/).map(term => {
    const [, word, times] = term.match(/^([A-Za-z]+)(.*)$/);
    return (RULES[word] ? `(?:${expand(RULES[word])})` : LETTER[word]) + times;
  }).join('')).join('|');
  return new RegExp(`^(?:${expand(RULES[name])})$`);
}

const LAID = { altar: 'a', under: 'k', you: 'y', moved: 'm', ring: 'z', planet: 'p', fool: 'f', 'hanged-man': 'h', judgement: 'j', step: 'n', person: 'k', ten: 't' };
export const spell = lay => lay.map(l => LAID[l.role] ?? LAID[l.card]).join('');
