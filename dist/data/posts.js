// Entries are independent of sky geometry. IDs are used in permanent article URLs.
// Each item can have an image URL, a caption, and a link to the full original piece.
import {home, places} from './atlas.js';
export const posts = [
  {
    id:'tingxuan', section:'about', title:'Hi, I’m Tingxuan.',
    summary:'I live in Seattle and work on machine learning for science. I’m curious about what we can learn from a model and what it can learn from us.',
    image:'assets/rainier.webp', caption:'Mount Rainier from across the water · an illustrated view of the Pacific Northwest',
    body:`At the University of Washington, I’ve worked with people studying materials, computer programs and biology. One question keeps coming up in different forms. What would convince us that a model has learned something about the world?

I’m especially interested in the parts of a scientific problem that begin before training. Sometimes a measurement takes days to simulate. Sometimes it already exists, hidden in a table in a paper. Sometimes two people watching the same video disagree about what they saw.

I keep this site as a place to write about those questions, the things I’m learning to build, and the places I’ve called home.`,
    url:home+'about.html'
  },
  {
    id:'off-the-clock', section:'about', title:'Off the clock',
    summary:'Badminton, a table full of board games, a sheet of paper to fold. A few things I make time for away from a screen.',
    body:`I’ve been learning to sing and to play the flute. I like origami, designing things for a D&D table, and reading philosophy, history and literature.

Food is another way I get to know a place. I’m usually happy to try something I’ve never had before.`,
    url:home+'about.html#off-h'
  },
  {
    id:'questions', section:'about', title:'Questions I keep coming back to',
    summary:'Where do our ideas about intelligence come from? What might the brain teach us about the models we build?',
    body:`I’m drawn to the overlap between computation and the natural sciences. When I read about cognition, I find myself asking which parts of a familiar explanation I could turn into a model and test.

The reverse question interests me just as much. Once we build a model, what could studying it tell us about the way minds work?`,
    url:home+'about.html#now-h'
  },
  {
    id:'skyfinder', section:'research', title:'Reading the temperature from a photograph',
    summary:'Can a model tell how cold it is from one outdoor photograph? I tested it on cameras it had never seen.',
    body:`A fixed outdoor camera gives a model a shortcut. If it recognizes the scene, it might already know quite a bit about the weather there. Splitting photographs at random can leave that shortcut intact.

For my SkyFinder experiments, I held out entire cameras. Images from those cameras stayed out of training, so the test asked how well the model could read an unfamiliar scene.

There’s a second question hiding in the average error. Most photographs come from fairly ordinary days. The easiest way to miss a failure on an unusually hot or cold day is to average it together with all the others. I looked at the rare temperatures separately.`,
    url:home+'research.html#temperature'
  },
  {
    id:'nanocellulose',section:'research',title:'A faster way to screen battery materials',
    summary:'A simulation can take days. I trained a model to approximate what happens as lithium moves through a material made from plant fibers.',
    body:`It’s hard to explore many variations of a design when each new test occupies a supercomputer for days. For a nanocellulose electrolyte, we wanted a first pass that would help decide which designs deserved a closer look.

I built the simulation pipeline that generates the training examples and trained a model to approximate those results. With a small simulation budget, the way we divide the examples matters. I used cross-validation to check how much our estimate depended on any one split.`,
    url:home+'research.html#surrogate'
  },
  {
    id:'proofs',section:'research',title:'Did the model follow the proof?',
    summary:'Two ways of proving the same theorem give us a way to test whether a proof assistant is listening.',
    body:`Suppose I give a model a theorem and a proof written out in ordinary language. It returns a proof that Lean accepts. That tells me the result checks out. It leaves open how the model got there.

In this benchmark I keep the formal statement fixed and change the strategy in the human proof. Then I can look for the corresponding change in the generated proof. The project repository records how the comparisons work and where the pipeline falls short.`,
    url:home+'research.html#proofs'
  },
  {
    id:'llm-from-scratch',section:'writing',title:'Building an LLM from scratch', date:'May 26, 2026',
    summary:'I wanted to understand each piece of a language model well enough to rebuild it, starting with the tokenizer.',
    body:`When I open a modern language model repository, the first thing I want to see is a single path through the model. How do words turn into tokens? Where do positions enter? What changes when attention looks back at the previous tokens?

In a production codebase those decisions can be scattered across kernels, configuration files and distributed training code. They make the system fast, but finding the idea I came to study takes a while.

So I started a small library called lmlib. The plan is to build one component at a time, write down the decisions, then compare each piece with an implementation in the wild. I want to be able to explain where two models part ways by pointing to a few lines of code.

There’s a personal reason for doing this slowly, too. I want the practice of designing something large enough that choices I make today will matter a month from now.`,
    url:home+'2026/llm-from-scratch/'
  },
  {
    id:'notebook',section:'writing',title:'Why I keep a public notebook',
    summary:'Explaining an idea to someone else is often how I find the step I skipped.',
    body:`I like to write down the parts of a project I wish I could have found when I started. A setup detail, a debugging trail, or the reason a method made sense on one dataset can be useful months later.

This is where those notes live alongside essays, questions from papers and things I’m still trying to understand.`,
    url:home+'writing.html'
  },
  ...[
    ['lhasa','Chengdu to Lhasa','From the Sichuan basin to the Tibetan Plateau along National Highway 318.',
    'The road west starts in Chengdu and passes through Ya’an, Luding and Kangding. Beyond Litang and Batang it continues through Markam and Zogang.\n\nOn the last part of the route, follow the line through Rawu, Bomi and Nyingchi into Lhasa. The travel map traces the drive, including the bends between the stops.','trip-g318-chengdu-to-lhasa'],
    ['boston','A New England loop','From Boston up the coast of Maine, then inland through the White Mountains and Vermont.',
    'In September 2026 the route began in Boston. After Plymouth, the coastal stretch ran through Kennebunkport, Portland Head Light and Camden to Acadia.\n\nThe return leg took a different path. From Colby College the road turned inland to North Conway, over Kancamagus Pass and on to Flume Gorge. Stowe and Smugglers’ Notch came before the drive back through Concord to Boston.','trip-new-england-loop'],
    ['seattle','Seattle, Washington','A place I’ve called home since 2023, and where I studied computer science.',
    'Seattle is the starting point for this atlas. On the sky map, the center is the point directly overhead. East is on the left, the way it looks if you face north and tip your head back.','seattle'],
    ['wuhan','Wuhan in spring','A stop at Wuhan University during cherry blossom season.',
    'The portrait on my About page was taken on the stone steps between the old university buildings on March 26, 2026. This is one of the cities I’ve lived in.','wuhan'],
    ['paul','St. Paul, Minnesota','One of the places I’ve lived along the Mississippi River.',
    'St. Paul and Eagan are two of the Minnesota pins on my map. At this latitude, the North Star stands about halfway between the horizon and the point overhead.','saint-paul'],
    ['tokyo','Tokyo, Japan','A stop on the western side of the Pacific.',
    'Tokyo and Seattle face the same ocean from opposite sides. Set both sky maps to the same season and compare the height of the northern stars above the horizon.','tokyo-jp'],
    ['sabah','Sabah, Malaysia','The closest stop in this atlas to the equator.',
    'Here, Polaris sits just a few degrees above the northern horizon. Switch to the spring sky and look south for stars that never rise over Seattle.','sabah-my']
  ].map(([id,title,summary,body,anchor])=>({id,section:'travel',title,summary,body,image:places.find(p=>p.id===id).image,caption:'Illustrated horizon · '+places.find(p=>p.id===id).name,url:home+'travel.html#'+anchor}))
];

