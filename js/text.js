/* All the text beside the diagram: introductions, option names and hints, analogies. */

/* plain-language version of each piece */
const STEP_INTRO = {
  tokens:
    "A model can only work with numbers. So the sentence is cut into pieces it knows, and each piece, called a token, is swapped for its number (its ID) in a fixed list, the vocabulary.",
  embedding:
    "Each word’s number points to a row in a big table. That row, 8 numbers here, is all the model has on the word so far. A row of numbers like this is also called a vector. Every later step edits these same rows.",
  position:
    "The rows say which words are here, but not in what order. So each row gets a small nudge that depends on its place in the sentence.",
  norm: "Rows can grow too large or too small as they get edited. This step scales every row to the same overall size, and keeps its pattern.",
  attention:
    "This is the only step here where words can look at each other. It is called self-attention because they look within their own sentence. A causal mask hides everything ahead, so each word looks back, finds the earlier words that matter to it, and copies some of their information into its own row.",
  residual:
    "The steps before this only suggest an edit. Here that edit is added to the row we already had, so the row is updated, not replaced.",
  "feed-forward":
    "Attention gathered information from other words. Here each word works on its own and makes sense of what it gathered. It does this with the classic kind of neural network, the MLP (multilayer perceptron). The result is another small edit to its row.",
  "output-head":
    "This is the LM head (language model head). It compares a row with every word the model knows, and gives each word a score. The row of the last word decides what comes next.",
  softmax:
    "Scores can be any number, so they are hard to compare. Softmax turns them into chances that add up to 100%.",
  looping:
    "Most models run each block once. A looped model runs the same block again before it answers, so it gets more steps to think without storing more weights. Every pass starts from the same rows, plus a message from the pass before.",
  sampling:
    "Pick a word using those chances, add it to the sentence, and run everything again for the next word. That loop is how a chatbot writes.",
};

const OPTION_NAMES = {
  rope: "RoPE",
  learned: "Learned",
  sin: "Sinusoidal",
  alibi: "ALiBi",
  rel: "Relative",
  nope: "None",
  l1: "Once",
  l2: "Twice",
  l3: "3 times",
  rms: "RMSNorm",
  ln: "LayerNorm",
  pre: "Before",
  post: "After",
  sand: "Both sides",
  mha: "MHA",
  gqa: "GQA",
  mqa: "MQA",
  mla: "MLA",
  full: "Causal",
  win: "Causal, last 4 words",
  relu: "ReLU",
  gelu: "GELU",
  swiglu: "SwiGLU",
  moe: "Experts (MoE)",
  one: "One",
  tied: "Tied",
  untied: "Separate",
};

const OPTION_GROUPS = {
  pos: ["Position", ["rope", "learned", "sin", "alibi", "rel", "nope"]],
  loop: ["Block runs", ["l1", "l2", "l3"]],
  norm: ["Type", ["rms", "ln"]],
  place: ["Placement", ["pre", "post", "sand"]],
  attn: ["Type", ["mha", "gqa", "mqa", "mla"]],
  range: ["Mask", ["full", "win"]],
  ffn: ["Activation", ["relu", "gelu", "swiglu"]],
  nets: ["Networks", ["one", "moe"]],
  tie: ["Table", ["tied", "untied"]],
};

/* one plain line per option, shown in the simple view */
const OPTION_HINTS = {
  l1: "The usual design. The rows go through each block once.",
  l2: "Looped. The same weights run a second time, with a message from the first pass.",
  l3: "Looped, as in Inkling 2 Mini. More thinking steps, with almost no extra weights to store.",
  rel: "Happens inside attention, in every block. Each head learns which distances to favor.",
  rope: "Rotary position embedding. Happens inside attention, in every block. Turns the queries and keys, and leaves the rows alone.",
  learned: "Added to the rows once, before the first block. Each place has its own trained row.",
  sin: "Added to the rows once, before the first block. Each place has a fixed wave pattern.",
  alibi: "Happens inside attention, in every block. Lowers the match for words further away.",
  nope: "Gives no direct hint about word order.",
  rms: "Only evens out the size. Most newer models use it.",
  ln: "Also centers the numbers around zero. Older models use it.",
  pre: "Evens out the copy that goes into each step.",
  post: "Evens out the result after each step, as in the 2017 original.",
  sand: "Evens out both what goes in and what comes out. Also called sandwich norm.",
  mha: "Multi-head attention. Every head keeps its own keys and values.",
  gqa: "Grouped-query attention. Heads share keys and values in small groups, so there is less to store.",
  mqa: "Multi-query attention. All heads share one set of keys and values.",
  mla: "Multi-head latent attention. Only a compressed summary of each word is stored, and each head rebuilds its own keys and values from it.",
  full: "Each word sees itself and every earlier word, never a later one.",
  win: "Also called a sliding window. Each word sees only itself and the three before it. Cheaper, but it can miss things.",
  relu: "Blocks every negative number.",
  gelu: "Like ReLU with a softer edge.",
  swiglu: "Learns a gate for every number: how much should get through?",
  one: "Every word goes through the same feed-forward network.",
  moe: "Mixture of experts. Several small networks, each using the activation above, and here only two work on each word.",
  tied: "Uses the same word table for reading and writing.",
  untied: "Learns a second word table just for writing.",
};

const STEP_OPTIONS = {
  looping: ["loop"],
  position: ["pos"],
  norm: ["norm", "place"],
  attention: ["attn", "range", "pos"],
  "feed-forward": ["ffn", "nets"],
  "output-head": ["tie"],
};

const STEP_POPUPS = {
  tokens: [["tokens", "See how real tokenizers cut words"]],
  embedding: [["tensor", "What is a tensor?"]],
  position: [["position", "Compare position methods"]],
  norm: [["norm-placement", "See what placement changes"]],
  attention: [
    ["attention", "See how heads share keys and values"],
    ["position", "Compare position methods"],
  ],
  sampling: [["sampling", "Compare ways to pick"]],
};

const STEP_PAPERS = {
  embedding: ["w2v"],
  norm: {
    rms: ["rms"],
    ln: ["ln"],
  },
  residual: ["res"],
  softmax: ["aiayn", "kd"],
  "output-head": ["tie"],
};

/* the feed-forward layer is an MLP; the activation is one part inside it */
const ACTIVATION_TITLES = {
  relu: "The activation: ReLU",
  gelu: "The activation: GELU",
  swiglu: "The activation, with a gate: SwiGLU",
  moe: "Many MLPs: mixture of experts",
};

const mlpText = () =>
  `<b>Why it needs ${state.ffn == "swiglu" ? "a gate" : "an activation"}.</b> Without one, going wide and back would be no better than a single learned table. ${
    state.ffn == "swiglu"
      ? "The gate lets each neuron react to some words and stay quiet for others."
      : "Bending each number lets a neuron react to some words and stay quiet for others."
  }</p><p><b>${ACTIVATION_TITLES[state.nets == "moe" ? "moe" : state.ffn]}.</b> `;

/* why each step exists: the first paragraph under "In more detail", before the specifics of the chosen option */
const STEP_BIG_PICTURE = {
  tokens: () =>
    "A list of every whole word would never end, and single letters would make every text very long. Tokens are the compromise: common words stay whole, and rare ones are built from pieces.",
  embedding: () =>
    "An ID is only a label: word 5 is not “close to” word 6 in any useful way. A list of numbers is something the model can compare and adjust. Every later step works in this same space.",
  position: () =>
    "Attention compares what words mean, not where they are. Without some sign of order, “the dog bit the man” and “the man bit the dog” would look almost the same to it.",
  norm: () =>
    "A real model edits these rows dozens of times. If each edit made the numbers a little bigger, that would snowball. A norm resets the scale every time.",
  attention: () =>
    "A word on its own says little: “it” could be anything. Attention is how a row picks up context, so “it” can come to stand for the animal in this sentence.",
  residual: () =>
    "If every step rewrote the row from scratch, the original word would soon be lost. Adding keeps what is there and layers changes on top.",
  "feed-forward": () =>
    state.nets == "moe"
      ? "A row packs many ideas into few numbers, and working on them takes room. Experts find that room by keeping many small networks and opening only the few that suit each word."
      : "A row packs many ideas into few numbers. The MLP spreads it into a bigger space, where there is room to pull those ideas apart and combine them in new ways. Then it squeezes the result back to the size the next step expects. Here that is 8 numbers to 12 and back. GPT-2 goes 4 times as wide.",
  "output-head": () =>
    "So far everything happened inside a space of 8 numbers. This step translates the result back into words, by asking for each word in the vocabulary: how well does this row match you?",
  softmax: () =>
    "The model never outputs a word directly, only a score for each one. To pick a word, those scores have to become chances: none below zero, all adding up to 100%.",
  looping: () =>
    "Hard questions can take more steps of work. Usually that means more blocks, and more weights to store. A loop gets the extra steps by using the same blocks again.",
};

/* everyday comparisons; [text] or [text, [[model word, everyday word], ...], where it stops working] */
const ANALOGIES = {
  tokens: [
    "Think of barcodes in a store. The register does not read “apple”, it scans a number and looks that up.",
  ],
  embedding: [
    "Words get coordinates here, the way cities do on a map. A city’s name says nothing about where it is, but its coordinates do. Words used in similar ways end up near each other. A map needs 2 numbers, this toy uses 8, and Llama 3 8B uses 4,096.",
  ],
  position: [
    "Picture a plane ticket with a seat number printed on it. It still says who you are, and now also where you sit.",
  ],
  norm: [
    "A music app does this when it evens out the volume between songs. The tune stays the same, but nothing is too loud or too quiet for the next step.",
  ],
  attention: [
    "Attention works a lot like a search engine.",
    [
      ["Query", "what you type in the search box"],
      ["Key", "the title of each page, checked against your search"],
      ["Value", "what the page actually says"],
      ["Head", "one search. Four heads run four different searches at once"],
    ],
    "One difference: it does not open just the best page. It takes a little from every page it is allowed to see, and more from better matches.",
  ],
  looping: [
    "Imagine proofreading a page several times. The same reader goes through the text again, starting from the original page each time, with notes from the last read.",
    [
      ["Same weights", "the same reader"],
      ["Starting rows", "the original page"],
      ["Message", "the notes from the last read"],
      ["Gate", "how much to trust those notes"],
    ],
  ],
  residual: [
    "In a shared document, suggested changes do not erase the draft. It stays, and each step only adds its edits on top.",
  ],
  relu: ["Picture a one-way valve. Positive numbers flow through, negative ones are stopped."],
  gelu: ["Picture a one-way valve that closes softly, so a little can still leak back."],
  swiglu: [
    "Imagine a mixing board.",
    [
      ["Value", "the sound on each channel"],
      ["Gate", "the slider that sets how much of it you hear"],
    ],
    "The model learns both: what to play, and when to turn it up.",
  ],
  moe: [
    "At a hospital’s front desk, the receptionist looks at each patient and sends them to two of the specialists. Nobody has to see every doctor. Unlike doctors, the experts are not given subjects. The model works out the split during training.",
    [
      ["Router", "the receptionist"],
      ["Expert", "a specialist"],
      ["Percentages", "whose advice counts for more"],
    ],
  ],
  "output-head": [
    "Go back to the map from the embedding step. After all the edits, the row for the last word has moved somewhere new. Which known word lies in the same direction?",
  ],
  softmax: [
    "Cut a pie by score. The higher the score, the bigger the slice, and a small lead earns a much bigger one. All the slices together make 100%.",
  ],
  sampling: [
    "It is a raffle. If a word has a 90% chance, it holds 90 of the 100 tickets. It usually wins, but not always.",
  ],
};
