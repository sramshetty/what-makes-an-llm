/* Text for the pop-ups. MODULES[id] = { n: name, c: color, k: design key, o: options }.
   Each option is [label, short label, explanation, formula, [paper keys]]. */

const MODULES = {
  tokens: {
    n: "Tokenizer",
    c: "tok",
    k: "tok",
    o: {
      bpe: [
        "BPE",
        "BPE",
        "Models read numbers, so text is first cut into pieces from a fixed vocabulary. Byte pair encoding (BPE) builds that vocabulary from a corpus, a large collection of example text. </p><p><b>Learning, done once:</b> split the corpus into word-like chunks, and those into single bytes. Count every pair of neighbors inside the chunks and glue the most frequent pair into a new piece. Count again and repeat, tens of thousands of times. The result is an ordered list of merges, with the most useful ones first.</p><p><b>Using it, on your text:</b> start from single bytes again and replay that list, earliest merge first, until none applies. Nothing is counted anymore. Common words end up as one token and rare words split into familiar chunks.</p><p>The paper below merged characters. GPT-2 applied the same idea to bytes.",
        "vocabulary ≈ 50,000 to 260,000 pieces",
        ["bpe"],
      ],
      bytes: [
        "Raw bytes",
        "Raw bytes",
        "Skip the learned vocabulary and feed the UTF-8 bytes. Nothing is ever out of vocabulary and typos do less damage, but sequences get several times longer, and attention has to pay for every extra position.",
        "vocabulary = 256",
        ["byt5", "blt"],
      ],
    },
  },
  embedding: {
    n: "Token embedding",
    c: "emb",
    o: {
      _: [
        "",
        "one row per token",
        "Each token ID is a row number in a big learned table. Looking up the row turns an arbitrary ID into a vector the network can do arithmetic on. Tokens used in similar ways drift toward similar rows during training.",
        "x = E[token id], with E of shape vocab × d",
        ["w2v", "tie"],
      ],
    },
  },
  position: {
    n: "Position",
    c: "pos",
    k: "pos",
    o: {
      rope: [
        "RoPE",
        "RoPE turns Q and K",
        "Applied inside attention, in every block, to queries and keys only. The embeddings are never touched. RoPE splits each query and key into pairs of numbers and rotates every pair by an angle that grows with position. When two words are compared, only the difference in rotation survives, so position enters the score only through how far apart the words are, not where they sit.",
        "angle = position × θ<sub>i</sub>, θ<sub>i</sub> = 10000<sup>−2i/d</sup>, d = key size per head",
        ["rope"],
      ],
      learned: [
        "Learned",
        "Learned",
        "Added once, to the embeddings, before the first block. A second table holds one trained vector per position. Simple and effective, but there is no row for a position beyond the training length, so the context window is a hard wall.",
        "x = E[token] + W[position]",
        ["aiayn"],
      ],
      sin: [
        "Sinusoidal",
        "Sinusoidal",
        "Added once, to the embeddings, before the first block. Every position gets a fixed fingerprint made of sine and cosine waves. Fast waves separate neighbors, slow waves separate distant regions, a bit like the hands of a clock. Nothing is learned. (With only 8 numbers and 6 words, this toy uses 100 in place of 10000.)",
        "PE(p, 2i) = sin(p / 10000<sup>2i/d</sup>), PE(p, 2i+1) = cos(p / 10000<sup>2i/d</sup>)",
        ["aiayn"],
      ],
      alibi: [
        "ALiBi",
        "ALiBi bias on scores",
        "Applied inside attention, in every block, to the scores. The embeddings, queries and keys are left alone; a penalty that grows with distance is subtracted from each score. Each head gets its own slope: steep heads read locally, shallow heads look far back.",
        "score = q·k / √d<sub>k</sub> − m × distance",
        ["alibi"],
      ],
      rel: [
        "Relative",
        "Learned bias on scores",
        "Applied inside attention, in every block, to the scores. Every head learns a bonus or a penalty for each distance: one step back, two steps back, and so on. It can prefer the previous word, or a word three back, where ALiBi can only fade with distance. In Inkling 2 Mini, and in this toy, the bias also depends on the word doing the looking.",
        "score = q·k / √d<sub>k</sub> + bias(word, distance)",
        ["shaw"],
      ],
      nope: [
        "None",
        "",
        "Add nothing. A causal model can still work out rough positions, because the first token sees one token, the second sees two, and so on. That asymmetry leaks order into the network.",
        "score = q·k / √d<sub>k</sub>",
        ["nope1", "nope2"],
      ],
    },
  },
  norm: {
    n: "Normalization",
    c: "norm",
    k: "norm",
    o: {
      rms: [
        "RMSNorm",
        "RMSNorm",
        "Divide each token’s vector by its typical size so numbers stay in a healthy range layer after layer. RMSNorm skips the centering step in LayerNorm: it is cheaper and usually works as well. This toy leaves out the learned gain γ.",
        "x / √mean(x²) × γ",
        ["rms"],
      ],
      ln: [
        "LayerNorm",
        "LayerNorm",
        "For each token separately, subtract the mean of its vector, then divide by the standard deviation. A learned scale (γ) and shift (β) let the model undo it where that helps; this toy leaves them out.",
        "(x − mean) / std × γ + β",
        ["ln"],
      ],
    },
  },
  "norm-placement": {
    n: "Norm placement",
    c: "norm",
    k: "place",
    o: {
      pre: [
        "Before (pre-norm)",
        "",
        "Normalize the copy that goes into each sublayer and leave the main path untouched. The signal has a clean route from the first layer to the last, which makes deep stacks much easier to train.",
        "x + f(norm(x))",
        ["pre"],
      ],
      post: [
        "After (post-norm)",
        "",
        "The original 2017 design: add first, then normalize the result. Every layer rescales the main path, so deep versions need careful learning-rate warmup. DeepNorm is a variant of this: it also normalizes after the add, so the residual is included, but first scales the residual up by a constant α and starts some weights smaller. That keeps very deep stacks stable.",
        "norm(x + f(x)), or norm(α·x + f(x)) in DeepNorm",
        ["aiayn", "pre", "deep"],
      ],
      sand: [
        "Both sides (sandwich)",
        "",
        "Known as sandwich norm: normalize what goes in and what comes out of each sublayer. The residual is added after the second norm, so the main path itself is never normalized. DeepNorm differs here, because its norm comes after the add and includes the residual. Gemma 2 uses the sandwich to keep training stable.",
        "x + norm(f(norm(x)))",
        ["sandw", "gem2"],
      ],
    },
  },
  attention: {
    n: "Self-attention",
    c: "attn",
    k: "attn",
    o: {
      mha: [
        "MHA",
        "Multi-head",
        "Each token’s vector is projected three ways: a query (what it is searching for), a key (what it can be found by) and a value (what it hands over when found). The dot product of a query and a key says how well they match. Heads run this in parallel with their own projections, so each can search for something different. In plain multi-head attention, every head owns its own keys and values.",
        "softmax(QKᵀ / √d<sub>k</sub>) V",
        ["aiayn"],
      ],
      gqa: [
        "GQA",
        "Grouped-query",
        "While generating, keys and values of all past tokens are kept in memory. Grouped-query attention lets a few query heads share one key/value head, which cuts that memory by the group size with little loss in quality.",
        "KV heads = heads ÷ group size",
        ["gqa"],
      ],
      mqa: [
        "MQA",
        "Multi-query",
        "The extreme case of sharing: all query heads read from a single key/value head. This has the smallest cache of the sharing designs and the fastest decoding, sometimes at a cost in quality.",
        "KV heads = 1",
        ["mqa"],
      ],
      mla: [
        "MLA",
        "Multi-head latent",
        "Multi-head latent attention. Rather than sharing heads, squeeze each token into one small latent vector and cache that. Every head rebuilds its own keys and values from it. Real MLA also caches a few extra uncompressed numbers per token for RoPE; this toy skips them.",
        "c = x·W<sub>down</sub>, then K = c·W<sub>K</sub>, V = c·W<sub>V</sub>",
        ["ds2", "ds3"],
      ],
    },
  },
  "attention-range": {
    n: "Attention range",
    c: "attn",
    k: "range",
    o: {
      full: [
        "Full",
        "Sees everything",
        "Each token can look at itself and everything before it, never ahead. The causal mask enforces that. Compute grows with the square of the length and the cache grows with every token.",
        "j ≤ i",
        ["aiayn"],
      ],
      win: [
        "Sliding window",
        "Sees last 4,096",
        "Each token only sees the most recent W tokens. The cache stops growing once the window is full. Information from further back can still arrive indirectly, hopping one window per layer.",
        "i − W < j ≤ i",
        ["long", "mis"],
      ],
    },
  },
  "feed-forward": {
    n: "Feed-forward",
    c: "ffn",
    k: "ffn",
    o: {
      relu: [
        "ReLU",
        "ReLU",
        "The simplest rule. A negative number becomes zero, and a positive one passes through unchanged.",
        "W₂ · max(0, W₁x)",
        ["aiayn", "kv"],
      ],
      gelu: [
        "GELU",
        "GELU",
        "A smooth version of ReLU, the rule that turns every negative number into zero. Under ReLU, a neuron that is always negative outputs only zeros, so training gets no hint about how to fix it and it stays useless. GELU lets a little through, which gives training something to work with.",
        "W₂ · GELU(W₁x)",
        ["gelu", "kv"],
      ],
      swiglu: [
        "SwiGLU",
        "SwiGLU",
        "Every neuron gets its own volume control. One learned table makes the values, and a second one makes the gates that turn each value up or down. The activation is SiLU, a smooth curve much like GELU, and it is applied only to the gate.",
        "W₂ · (SiLU(W<sub>g</sub>x) ⊙ W<sub>v</sub>x)",
        ["glu"],
      ],
    },
  },
  residual: {
    n: "Residual add",
    c: "res",
    o: {
      _: [
        "",
        "",
        "Each sublayer (attention or feed-forward) adds its output to what came in, instead of replacing it. The vector becomes a shared notebook: every layer reads from it and writes a small edit. It also helps training: corrections, called gradients, get a direct path back to the early layers.",
        "x ← x + f(x)",
        ["res"],
      ],
    },
  },
  "output-head": {
    n: "LM head",
    c: "out",
    k: "tie",
    o: {
      tied: [
        "Tied",
        "Tied to embedding",
        "The LM head is also called the unembedding. Compare the final vector with a vector for every token in the vocabulary. Each dot product is a logit: a raw score for how well that token fits next. Tying reuses the embedding table for this, saving a whole table of parameters.",
        "logits = h · Eᵀ",
        ["tie"],
      ],
      untied: [
        "Separate",
        "Separate matrix",
        "The LM head is also called the unembedding. Here it has its own table, used only for output. Reading a word and predicting it are different jobs, and in large models the extra table is a small share of the total.",
        "logits = h · Uᵀ",
        ["tie"],
      ],
    },
  },
  softmax: {
    n: "Softmax",
    c: "out",
    o: {
      _: [
        "",
        "logits to probabilities",
        "Logits can be any number, and there is one row of them for every position in every sequence. Softmax makes each row positive with an exponential, then divides by the row’s total. Exponentials reward leads: at temperature 1, a logit that is 1 higher becomes about 2.7 times more likely.",
        "p<sub>i</sub> = e<sup>z<sub>i</sub>/T</sup> / Σ<sub>j</sub> e<sup>z<sub>j</sub>/T</sup>",
        ["aiayn", "kd"],
      ],
    },
  },
  sampling: {
    n: "Pick a word (sampling)",
    c: "out",
    k: "samp",
    o: {
      greedy: [
        "Greedy",
        "Greedy",
        "Always take the most likely token. It is repeatable and good for short factual answers, but longer text tends to fall into loops.",
        "argmax p",
        ["topp"],
      ],
      topk: [
        "Top-k",
        "Top-k",
        "Keep the k most likely tokens, rescale them to add up to 1, and draw one at random. The cutoff is the same whether the model is confident or unsure.",
        "keep the k largest p",
        ["topk"],
      ],
      topp: [
        "Top-p",
        "Top-p",
        "Keep the smallest set of tokens whose probabilities add up to at least p. The set shrinks when the model is confident and grows when many answers would do.",
        "smallest set with total probability ≥ p",
        ["topp"],
      ],
      minp: [
        "Min-p",
        "Min-p",
        "Keep every token that is at least some fraction as likely as the favorite. The bar moves with the model’s confidence, which helps at high temperature.",
        "keep p ≥ m × p<sub>max</sub>",
        ["minp"],
      ],
    },
  },
};

const LOOP_TEXT =
  "The only extra weights are the small gates described below. In Inkling 2 Mini, blocks 7 to 18 of 24 run three times, so each token makes 48 block visits with 24 blocks of weights. Every pass starts again from the rows that entered the loop, and passes 2 and 3 also get a message: a summary of what the pass before worked out. A learned gate sets how much of the starting row to forget and how much of the message to let in. The gate starts closed and opens during training.</p><p><b>Simplified here:</b> this toy mixes the message in once per pass, with one learned gate for each of the 8 numbers. The real model does it inside every looped block, separately for queries, keys, values and experts, and its gates depend on the word. Each pass also keeps its own keys and values, so looping costs time and cache memory rather than many more weights. The real model also has short convolutions, which let each word take in the few words just before it outside attention.";

MODULES.looping = {
  n: "Loop",
  c: "again",
  k: "loop",
  o: Object.fromEntries(
    [
      ["l1", "Once"],
      ["l2", "Twice"],
      ["l3", "3 times"],
    ].map(([k, n]) => [
      k,
      [n, "", LOOP_TEXT, "x = (1 − forget) ⊙ start + gate ⊙ message", ["hug", "ut", "ares"]],
    ]),
  ),
};

/* one network or many experts: a separate choice from the activation */
const EXPERTS_TEXT = [
  "MoE",
  "Mixture of experts",
  "Keep many feed-forward networks, each with its own activation inside, and let a small router send each token to only a few. The model can store far more, while each token pays only for the experts it visits. Real experts are often narrower than the row: 2,048 numbers for a row of 7,168 in DeepSeek-V3.",
  "Σ p<sub>e</sub> · expert<sub>e</sub>(x), over the top experts",
  ["moe", "sw", "mix"],
];

MODULES.tensor = {
  n: "What is a tensor?",
  c: "emb",
  o: {
    _: [
      "",
      "",
      "A tensor is an array of numbers with any number of dimensions. A single number has 0, a row (vector) has 1, a grid (matrix) has 2, and a stack of matrices has 3. Its shape lists the size of each dimension. The model reads whole stacks at once: many sentences side by side, all pushed through the same steps.",
      "shape = sentences × words × 8",
      [],
    ],
  },
};
