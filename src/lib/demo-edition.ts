// Read-only originals for the demo edition. Slugs live outside the publication routes.
export const prints = [
  {
    slug: "blue-hour",
    title: "Blue Hour",
    medium: "Digital landscape",
    width: 1200, height: 900,
    alt: "A tiny train with amber windows crosses a black viaduct. A silver moon hangs above layers of blue mountains and a still lake.",
    note: "The train has thirty lit windows. I kept shrinking them until the trip felt like a long one. The moon stayed exactly the same size.",
  },
  {
    slug: "house-rules",
    title: "House Rules",
    medium: "Geometric collage",
    width: 800, height: 1000,
    alt: "A cream die tumbles over a vermilion field of black stripes, torn pink paper and a yellow burst.",
    note: "An entire room can go quiet while a die is in the air. I wanted the split second just before all that noise comes back.",
  },
  {
    slug: "cross-talk",
    title: "Cross Talk",
    medium: "Generative line drawing",
    width: 1000, height: 1000,
    alt: "Two luminous sets of fine lilac and acid green lines curl into a knotted wave on a dark violet ground.",
    note: "Two voices start on opposite sides of the page. Follow a line with your finger and you can see where each speaker runs out of breath.",
  },
] as const;

export const stories = [
  {
    slug: "the-quiet-car",
    title: "The Quiet Car",
    genre: "Speculative fiction",
    print: prints[0],
    synopsis: "A conductor with a pocket full of spare buttons has one stop left to make before his last shift ends.",
    paragraphs: [
      "On the last night of his thirty years with the railway, Vic found a little girl sewing a button onto the moon.",
      "She had a window seat in the quiet car. Every time the train rounded a bend she had to shuffle along the blue upholstery to keep the moon in her embroidery hoop. Four inches of white thread ran through the glass.",
      "“You’ll have to take that down before the tunnel,” he whispered.",
      "“I know.”",
      "She bit the thread. A small, dark circle hung just inside the moon’s lower edge.",
      "Vic punched her ticket. She was going to Bellwater, the old stop on the far side of the lake. They’d taken it off the timetable the summer the dam went up. He could still draw the station from memory, right down to the bicycle chained to the drainpipe.",
      "“Anyone meeting you?”",
      "“My brother. He’s got a bicycle.”",
      "Vic sat down.",
      "He had spent most of his working life keeping track of the last time he’d seen his sister. He’d been sixteen. She’d been nine. He’d promised to fetch her from the train and had gone swimming with a boy from the next village instead. By the time he got back to the platform there was a brass button on the ground and no sign of her.",
      "For years, at every station, he’d picked up any button he found. They weighed down the left side of his uniform. His tailor had learned to cut the jacket a little shorter there.",
      "“Ruth?”",
      "She looked at him with the particular impatience of a child who has been sitting in the same place for a very long time.",
      "“You’re late.”",
      "The driver sounded the horn for the tunnel. The little girl reached for Vic’s pocket and came up with a fistful of buttons. She chose a brass one, slipped it through a hole in her cuff, then took her brother’s hand.",
      "For twelve seconds the windows went black.",
      "When the train came out over the water, the driver saw two lights moving along the old road below. One was a bicycle lamp, wobbling under the weight of a passenger on the handlebars. The other was its reflection in the lake.",
      "At the terminus they found Vic’s jacket folded neatly on a seat. For the first time in years, the hem was crooked.",
    ],
  },
  {
    slug: "motion-to-adjourn",
    title: "Motion to Adjourn",
    genre: "Tabletop comedy",
    print: prints[1],
    synopsis: "The dragon would like the minutes to reflect that the adventurers brought their own folding chairs.",
    paragraphs: [
      "Minutes of the first meeting of the tenants of Blacktooth Keep, recorded by Pip, goblin, acting secretary and only person present with a pencil.",
      "The meeting opened with a small fire. The chair apologized.",
      "Present were one dragon, four adventurers and eleven goblins. The adventurers brought folding chairs, which caused a ripple of concern among those of us who had expected them to be leaving shortly.",
      "The paladin stood to read the king’s order of eviction. Halfway through, the wizard leaned over and pointed out that the royal seal was a potato cut in the shape of a lion. The paladin sat down.",
      "The dragon asked whether anyone else had received a letter.",
      "We all had.",
      "Mine said that if I wished to continue living in the east tower I should deliver six silver pieces to a hollow stump by the mill. The cleric had paid twelve for a permit to rescue a princess. There is no princess. We do have a very tall girl called Fran who does the gutters.",
      "At this point Fran came in through a window and identified the stump as the property of a man who had recently sold her a ladder.",
      "A motion was made to go down to the mill and eat him.",
      "The cleric proposed an amendment. First we should ask for our money back.",
      "The amendment carried by a narrow margin. The dragon requested that I underline the word “first.”",
      "On our way out, the smallest of the adventurers hung back to help me stack the chairs. She asked how often we met.",
      "I said this was the first time.",
      "“Shame,” she said. “I’m free most Thursdays.”",
      "I have taken the liberty of booking the hall.",
    ],
  },
] as const;

export type DemoPrint = (typeof prints)[number];
export type DemoStory = (typeof stories)[number];
