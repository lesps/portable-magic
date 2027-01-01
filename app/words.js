// What to say at each touch: old ritual and magical lines put into modern English. `old` is the line as its source prints it. `loose` says where the new line strays from it.
// Every source was published before 1929. Portable Magic's own lines are in copyright and are not used. It says no power lies in the particular words (p. 123).
// The names of God are left out, and so are the threats to spirits. {names}, {quarter}, {wish} and {card} are filled in.
export const BOOKS = {
  agrippa: { short: 'Agrippa', title: 'Three Books of Occult Philosophy', by: 'Heinrich Cornelius Agrippa, translated by J.F', year: 1651 },
  oracles: { short: 'Chaldean Oracles', title: 'The Chaldæan Oracles of Zoroaster', by: 'edited by William Wynn Westcott, another founder. The oracles themselves are Greek, from about the 2nd century', year: 1895 },
  key: { short: 'Key of Solomon', title: 'The Key of Solomon the King', by: 'translated by S. L. MacGregor Mathers, a founder of the Golden Dawn', year: 1889 },
  bible: { short: 'King James Bible', title: 'The King James Bible', by: 'which the old rituals often quote', year: 1611 },
};

const line = (say, old, book, at, loose) => ({ say, old, book, at, ...(loose && { loose }) });
const settle = element => line(`${element}, go back to your place, and let there be peace between us.`, 'let each of you return unto his place; be there peace between us and you', 'key', 'book 1, chapter 7', 'The old line sends spirits home. Here it is said to each element in turn.');

export const LINES = {
  names: { say: '{names}.' },
  'altar.open': line('Four elements are the ground of everything that has a body.', 'There are four Elements, and originall grounds of all corporeall things', 'agrippa', 'book 1, chapter 3'),
  'altar.wands': line('Fire in the {quarter}, bright in all things, and hidden.', 'it is in all things bright, and at the same time occult, and unknown', 'agrippa', 'book 1, chapter 5'),
  'altar.cups': line('Water in the {quarter}. Without it nothing can live.', 'without it no living thing can live', 'agrippa', 'book 1, chapter 6'),
  'altar.swords': line('Air in the {quarter}, the breath that gives life to all things.', 'This is a vitall spirit, passing through all Beings, giving life, and subsistence to all things', 'agrippa', 'book 1, chapter 6'),
  'altar.pentacles': line('Earth in the {quarter}, the foundation and mother of all things.', 'it is the Center, foundation, and mother of all things', 'agrippa', 'book 1, chapter 5'),
  'altar.close': line('And I hold all four in me.', 'contain and maintain in himself all numbers, measures, weights, motions, Elements', 'agrippa', 'book 2, chapter 27', 'Agrippa says it of every person, in a longer list.'),
  'ring.open': line('From the center, every way out is equal.', 'The Centre from which all (lines) which way soever are equal', 'oracles', 'number 124'),
  'ring.close': line('The swift sun goes around the center, as it always has.', 'the Swift Sun doth pass as ever around a Centre', 'oracles', 'number 125'),
  'ring.self': line('It hurries on toward that center of resounding light.', 'Eagerly urging itself towards that Centre of resounding Light', 'oracles', 'number 126'),
  'triangle.close': line('Lift up your heads, you gates, and rise, you everlasting doors.', 'Lift up your heads, O ye gates, and be ye lift up ye everlasting doors', 'key', 'the fifth pentacle of Mercury, which opens doors, after Psalm 24'),
  'send.from': { say: '{wish}' },
  'send.to': line('My word goes out from me, and it will not come back empty.', 'So shall my word be that goeth forth out of my mouth: it shall not return unto me void', 'bible', 'Isaiah 55:11', 'In the old line God is speaking.'),
  'send.stay': line('A threefold cord is not quickly broken.', 'a threefold cord is not quickly broken', 'bible', 'Ecclesiastes 4:12', 'The old line is a proverb about companions. Here the cord ties you to your wish.'),
  'spirit.from': line('Spirit of the {card}, I call you. Come without delay.', 'we conjure ye to come unto us promptly and without any delay', 'key', 'book 1, chapter 7'),
  'spirit.to': line('Come gently, like the breeze.', 'come unto us in an agreeable and gracious manner like the breeze', 'key', 'book 1, chapter 7'),
  'spirit.stay': line('Let us talk, as a friend talks to a friend.', 'talk with thee, as a friend speaketh unto a friend', 'key', 'book 1, chapter 7', 'The old book promises that a spirit will talk this way. It isn’t a line to say there.'),
  'reach.from': line('However far away you are, my mind can reach yours.', 'signifie his mind unto another man, abiding at a very long and unknown distance from him', 'agrippa', 'book 1, chapter 6', 'Agrippa describes sending a thought to someone far off. He gives no words for it.'),
  'reach.to': line('Wear me like a seal on your heart. Love is as strong as death.', 'Place me as a signet upon thine heart, as a signet upon thine arm, for love is strong as death', 'key', 'the second pentacle of Venus, after Song of Songs 8'),
  'reach.stay': line('May a watch be kept between you and me while we are apart.', 'The LORD watch between me and thee, when we are absent one from another', 'bible', 'Genesis 31:49', 'The old line asks the Lord to keep it.'),
  'clear.wands': settle('Fire'), 'clear.cups': settle('Water'), 'clear.swords': settle('Air'), 'clear.pentacles': settle('Earth'),
};
export const WORDS = Object.fromEntries(Object.entries(LINES).map(([key, l]) => [key, l.say]));
