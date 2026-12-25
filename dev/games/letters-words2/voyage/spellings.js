// Curated equivalents. Never strip spaces or hyphens globally: “in sight”
// and “insight”, “some time” and “sometime” have different uses.
export const variants = `OK|okay
hard-working|hardworking
stomach ache|stomachache
head teacher|headteacher
tick tock|tick-tock
moon cake|mooncake
home town|hometown
story book|storybook
say good-bye|say goodbye
slide show|slideshow
livingroom|living room
milk shake|milkshake
south-west|southwest
north-east|northeast
north-eastern|northeastern
north-western|northwestern
town house|townhouse
organised|organized
news stand|newsstand
litre|liter
smart phone|smartphone
fire fighter|firefighter
dish washer|dishwasher
post-graduate|postgraduate
best-seller|bestseller
hydro-electric|hydroelectric
semi-circle|semicircle
appetising|appetizing
revolutionise|revolutionize
room-mate|roommate
airconditioning|air conditioning
memorisation|memorization
socialise|socialize
mini-skirt|miniskirt
multi-cultural|multicultural
see-saw|seesaw
bird-watching|birdwatching
sea-sick|seasick
roof-top|rooftop
empathise|empathize
first-aid|first aid
Viet Nam|Vietnam
weight lifting|weightlifting
will power|willpower
beancurd|bean curd
colour|color
colours|colors
colourful|colorful
centre|center
favourite|favorite
neighbour|neighbor
neighbourhood|neighborhood
labour|labor
travelling|traveling
travelled|traveled
traveller|traveler
theatre|theater
analyse|analyze
realise|realize
organise|organize
organisation|organization
recognise|recognize
recognised|recognized
apologise|apologize
behaviour|behavior
honour|honor
humour|humor
flavour|flavor
favour|favor
favourable|favorable
grey|gray
jewellery|jewelry
kilometre|kilometer
centimetre|centimeter
millimetre|millimeter
defence|defense
counsellor|counselor
fulfil|fulfill
memorise|memorize
emphasise|emphasize
globalisation|globalization
specialise|specialize
civilisation|civilization
industrialisation|industrialization
criticise|criticize
fibre|fiber
sceptical|skeptical
catalogue|catalog
organiser|organizer`
  .split('\n')
  .map((line) => line.split('|'));

const equivalents = new Map();
for (const [a, b] of variants) {
  equivalents.set(a.toLowerCase(), b);
  equivalents.set(b.toLowerCase(), a);
}
export const alternateSpelling = (word) => equivalents.get(word.toLowerCase());
// Ignore a sentence's optional final punctuation, but keep abbreviations and
// ellipses (“No.” and “no”, “leave ... behind” and “leave behind”) distinct.
const spokenText = (word) => (word.includes(' ') ? word.replace(/([a-z])[!?.]$/, '$1') : word);
export function sameSpelling(a, b) {
  const x = spokenText(a.toLowerCase()),
    y = spokenText(b.toLowerCase());
  return x === y || alternateSpelling(x)?.toLowerCase() === y;
}
