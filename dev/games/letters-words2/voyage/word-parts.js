// Editorial POS for school entries without a dictionary tag. Keep case and
// punctuation: May/may, US/us and I'm are distinct entries.
const groups = [
  [
    '名词、形容词',
    'alternative commercial conservative contemporary first-aid flag-raising human initial local mass novel patient post-graduate post-impressionist quality representative square superior sweet top Anglo-Saxon Arab Buddhist Cantonese Christian Chinese Danish English French Irish Kazak Nazi Polish Siberian Victorian final running',
  ],
  [
    '名词、动词',
    'abuse appeal approach associate bother brush camp cause check circle con conflict control coordinate copy cough cross-check daydream deal decline desire drop echo endeavor fax fear filter fire fish flies fly glue grasp guarantee guard hope litter mind note offer pace paint phone picnic plan praise proceeds promise rebel redesign regret risk rule rush sense shortlist speed sponsor stamp sum supplement support surprise switch tire trade treat trust value waste wish dream',
  ],
  ['形容词、动词', 'complete fit fixed frequent own planned spare'],
  ['形容词、副词', 'better else far faster pretty'],
  [
    '形容词',
    'aboriginal after-school agro-scientific air-filled anti-ageing antisocial auld backward-curving breathable bright-coloured bullet-nosed capitalized certain certificated corporate decision-making deep-breathing difficult dish-shaped disorganised dress-down driverless easy-care electrodermal encouraging end-of-term everyday fantastic fashion-conscious fat-free flavourful frictionless good-looking good-tempered greatest hand-made hard-working heat-sensing holographic how-to hydrothermal iced increasing interteam jeweled left-handed low-carbon medium-rare multi-ethnic non-living non-native non-official non-working odourless official-looking one-size-fits-all organisational over-emotional overlapping paralysed performance-enhancing photoelectric pin-striped powder-free power-free pre-owned pro-environment problem-solving recognisable red-crowned refillable rotating shortest single-use sliced sparkly stress-free stress-reducing stress-resistant stronger super-excited titanic-sized transgenic twisting ultra-high unalienable unbeaten unequalled unexplained unhygienic unspoilt wake-up weight-loss welcoming well-argued well-known well-learned well-liked feather-covered orange-and-white Celsius Celtic Germanic three-D 3-D Western',
  ],
  [
    '副词',
    'actually apparently away communally criminally expectantly finally gymnastically intuitively maybe now often really resentfully sometime weightlessly',
  ],
  [
    '动词',
    'are attend became conserve deregulate drinking eating extinguishing going got hand-wash ice-skate ill-treat looking minimise misunderstood over-wear overstimulate paralyse playing rang taking teasing unblock waterski upcycle',
  ],
  ['感叹词', 'aargh ahlan er gee ha hm hooray miaow thanks urgh whoa woof wow yuck yuk OK'],
  [
    '数词',
    'eighty-four eighty-two fifteen fifty-four fifty-six fifty-three five forty-six forty-three fourteen sixty-eight thirty-three thirty-two twelfth twenty-eight twenty-fifth twenty-first twenty-five twenty-nine twenty-seven twenty-six twenty-third twenty-three twenty-two',
  ],
  ['代词', 'hers nothing ours theirs Yours'],
  ['介词', 'beneath during towards'],
  [
    '缩写',
    'AD AI ALS AM APA AR BBC BBQ BCE CCTV CD CE CPR CV DDS DDT DJ DNA DVD FAQs FIFA GDP GPS ID IT LDC LED MRI NASA NBA PC PE PhD PLA PM PRC PS SARS UFO UK UN UNESCO UNICEF US USA VR WHO WTO CD-ROM cm km kg mm pm VCD vcd No. sec',
  ],
  [
    '缩略形式',
    "aren't couldn't didn't hasn't haven't he's here's I'd I'll I'm isn't it's let's mustn't she's that's there's they're we'll we're what's when's where's who's won't wouldn't you'll you're",
  ],
  ['情态动词缩写', "can't"],
  ['助动词缩写', "don't"],
  [
    '专有名词',
    "Albania Alberta Aristotle August Australia Beijing Birmingham Bolivia Brussels Bulgaria Cairo Cambridge Cappadocia Ceylon Challenger Chicago Chinatown Christmas Churchill Clovis Colombo Columbus Cusco DiMaggio Disneyland Dollywood Edmonton Eurasia Friday Ghana Halifax Hitler Holland Iceland Jasper Jupiter Leo Lycra March May Melbourne Memphis Mencius Mercury Monday Montreal Mozart Neptune Neuschwanstein Nevada NeXT Ontario Panama Pluto Princeton Rio Russia Saturday Seoul Sunday Svalbard Tagore Tasmania Thursday Tokyo Tuesday Uranus Venus Wednesday Wi-Fi Winnipeg Xi'an",
  ],
  ['限定词、代词', 'another any both many several some'],
  ['限定词、代词、副词', 'more most much enough'],
  ['限定词', 'every'],
  ['介词、连词、副词', 'after before'],
  ['介词、副词', 'along'],
  ['副词、动词', 'forward'],
  ['介词、连词', 'than'],
  ['连词、副词', 'though so'],
  ['连词', 'whether'],
  ['名词、介词', 'minus past'],
  ['名词、介词、副词', 'inside'],
  ['名词、副词', 'today tomorrow yesterday'],
  ['动词、名词、形容词', 'express'],
  ['情态动词、名词', 'can'],
  ['数词（约数）', 'seven-ish'],
  [
    '名词',
    "abbreviation Aborigine acupressure analyser animal-lover Apsaras attention ax barcode belonging bio-technology biogas bioinformatician birdwatching blow-hole booking bottle bottom boundlessness Braille broadband budgie butter catering catgut changer childishness chiwen Christianity co-founder Cockney commercialization confounder corn-on-the-cob cornflakes coronavirus cotton couple cow creator crises crosstalk cyberspace demo disuse diversion donut Dr driftnet durian dyke e-dog e-friend e-pal e-ticket Ebola elf erhu ex-gangster fin fiord firecracker firefighting fishnet flashlight forgetfulness fruits funfair gaucho gene-therapy giraffe grapes great-grandma great-grandpa greening horse-rider ice-cream icepack imaginings Impressionism infliction influencer jack-o'-lantern jiaozi judgment just-me-ism keyword landfall letter lifebuoy light-headedness line loudspeaker Madame mahatma medallist mic micro-film microbiome microblogging Miss monkey monsieur Mr Mrs Ms mustache nightmare onions orangutan over-fishing paper-cuts paragliding people pH Pharaoh phishing pi pipa plant-eater playground portrait-sketching posthouse prefix pro product protection pull-up quinceanera reading rivers rocketry roof-top round-up saint Sami samosa sanitizer sea-slug seasickness self-assessment self-focus semi-circle series sheepdog shoes silk Sinologist sister sit-up skatepark slashie sleeplessness sling-shots smartboard snowrafting sockencranz socks soya splendor sportspeople strait-jacket strawberry stuntman suncream superstorm swimming T-shirts tangyuan teabag telecom teleworking townhouse tracksuit trolleybus uniqueness urbanisation vigor Viking vlog volleyball weight-training weightlifter weiqi windsurfing wolves zapper zongzi autopilot co-pilot cyberbullying fries God hurdles logging Mr. Ms. netizen pence school-leaver spiderman tick-tock trailer West Westerner X-ray",
  ],
];
export const schoolParts = new Map(
  groups.flatMap(([tag, line]) => line.split(' ').map((word) => [word, tag])),
);
