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
  `<b>The MLP.</b> Learned tables of weights with an activation in between. The way in changes the row from 8 numbers to ${state.nets == "moe" ? "6 inside each expert here. Real experts are often narrower than the row too: in DeepSeek-V3 they go from 7,168 numbers to 2,048" : "12 here, and to 4 times as many in GPT-2"}. The way out brings it back to 8. Every word goes through the same tables, on its own. ${state.ffn == "swiglu" ? "Multiplying by a gate is what makes the extra layer worth having: without the gate, the tables would collapse into a single one." : "The activation is what makes the extra layer worth having: without it, the tables would collapse into a single one."}</p><p><b>${ACTIVATION_TITLES[state.nets == "moe" ? "moe" : state.ffn]}.</b> `;

/* everyday comparisons; [text] or [text, [[model word, everyday word], ...], where it stops working] */
const ANALOGIES = {
  tokens: [
    "Like barcodes in a store. The register does not read “apple”, it scans a number and looks that up.",
  ],
  embedding: [
    "Like coordinates on a map. A city’s name says nothing about where it is, but its coordinates do. Here, words used in similar ways end up near each other. A map needs 2 numbers, this toy uses 8, and Llama 3 8B uses 4,096.",
  ],
  position: [
    "Like seat numbers printed on tickets. The ticket still says who you are, and now also where you sit.",
  ],
  norm: [
    "Like evening out the volume between songs. The tune stays the same, but nothing is too loud or too quiet for the next step.",
  ],
  attention: [
    "Like using a search engine.",
    [
      ["Query", "what you type in the search box"],
      ["Key", "the title of each page, checked against your search"],
      ["Value", "what the page actually says"],
      ["Head", "one search. Four heads run four different searches at once"],
    ],
    "One difference: it does not open just the best page. It takes a little from every page it is allowed to see, and more from better matches.",
  ],
  looping: [
    "Like proofreading. The same reader goes through the text again, starting from the original page each time, with notes from the last read.",
    [
      ["Same weights", "the same reader"],
      ["Starting rows", "the original page"],
      ["Message", "the notes from the last read"],
      ["Gate", "how much to trust those notes"],
    ],
  ],
  residual: [
    "Like suggested changes in a shared document. The draft stays, and each step only adds its edits on top.",
  ],
  relu: ["Like a one-way valve. Positive numbers flow through, negative ones are stopped."],
  gelu: ["Like a one-way valve that closes softly, so a little can still leak back."],
  swiglu: [
    "Like a mixing board.",
    [
      ["Value", "the sound on each channel"],
      ["Gate", "the slider that sets how much of it you hear"],
    ],
    "The model learns both: what to play, and when to turn it up.",
  ],
  moe: [
    "Like the front desk at a hospital. The receptionist looks at each patient and sends them to two of the specialists. Nobody has to see every doctor. Unlike doctors, the experts are not given subjects. The model works out the split during training.",
    [
      ["Router", "the receptionist"],
      ["Expert", "a specialist"],
      ["Percentages", "whose advice counts for more"],
    ],
  ],
  "output-head": [
    "Like checking which city you are heading for. After all the edits, the row for the last word has moved somewhere new. Which known word points the same way?",
  ],
  softmax: [
    "Like cutting a pie by score. The higher the score, the bigger the slice, and a small lead earns a much bigger one. All the slices together make 100%.",
  ],
  sampling: [
    "Like a raffle. If a word has a 90% chance, it holds 90 of the 100 tickets. It usually wins, but not always.",
  ],
};
