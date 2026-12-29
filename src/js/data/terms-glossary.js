
/* ---------- terms: the vocabulary ---------- */
(function(){
  var root=document.getElementById('terms-list');if(!root)return;
  var G=[
   ['The model',[
    ['Model','The trained function itself: a fixed design plus billions of learned numbers. When people say a model was released, this is the thing.'],
    ['Parameters, or weights','The adjustable numbers inside the model. Training sets them. A 70-billion-parameter model has 70 billion of them.'],
    ['Machine learning','The part of AI in which a system improves at a task by learning from data. Deep learning is machine learning with many-layered neural networks.'],
    ['Token','The unit a model reads and writes. A common word is often one token and a rare word is split into several. In English a token averages about four characters.'],
    ['Embedding','The list of numbers a model uses to represent a token or a passage. Similar meanings get similar numbers.'],
    ['Transformer','The network design, introduced in 2017, that nearly all large language models use. Its key part is attention.'],['Residual stream','The running copy of a token’s vector inside a Transformer. Each layer reads it and adds its result, instead of replacing it.'],['Feed-forward network','The part of each Transformer layer that works on one token’s vector at a time. It holds about two-thirds of the weights.'],['Layer normalization','A step that rescales a vector so its numbers stay in a steady range. RMSNorm is a cheaper variant.'],
    ['Context window','The maximum number of tokens, input plus output, that the model can work with at once. Anything outside it, the model cannot see.'],
    ['Tokenizer','The program that cuts text into tokens before the model sees it. Its vocabulary is fixed before training starts.'],
    ['Byte-pair encoding, BPE','The usual way to build a tokenizer: keep merging the most frequent pair of neighboring symbols until the vocabulary is the size you want.'],
    ['Attention head','One of several attention calculations that run side by side in a layer, each with its own weights.'],
    ['Diffusion model','A model that generates images, sound or video by starting from random noise and removing a little of it at each step.'],
    ['Latent space','A compressed version of the data that a model works in. Most image generators remove noise there and unpack the picture at the end.'],
    ['Multimodal','Able to take in or produce more than one kind of data, such as text, images and audio.'],
    ['Convolution','Sliding one small grid of weights, a kernel, across an image and recording how strongly each spot matches.']]],
   ['Training',[
    ['Training','Any process that changes the weights. Pre-training and post-training are both training.'],
    ['Loss','A single number for how wrong the model was on an example. Training tries to push it down.'],
    ['Gradient descent','The method for lowering the loss: work out which way each weight should move, then move all of them a small step. Language models use a refined version called AdamW.'],
    ['Generalization and overfitting','Generalization is doing well on examples never seen in training. Overfitting is memorizing the training examples and failing on new ones.'],
    ['Backpropagation','The calculation that tells gradient descent how much each weight contributed to the error.'],
    ['Pre-training','The first and largest phase. The model learns general language and knowledge by predicting the next token across a huge amount of text.'],
    ['Self-supervised learning','Learning where the data supplies its own answers. In text, the next word is the answer, so no person has to label anything.'],
    ['Supervised learning','Learning from examples that people have labeled with the right answer, such as photos tagged cat or dog.'],
    ['Fine-tuning','Continuing to train an existing model on a smaller, chosen set of examples to adapt it to a job or a style.'],
    ['Post-training','Everything done to a model after pre-training to make it useful and safe: fine-tuning, RLHF and other reinforcement learning.'],
    ['Reinforcement learning, or RL','Learning by trial and reward. The system tries something, gets a score, and shifts toward what scored well.'],
    ['RLHF','Reinforcement learning from human feedback. People compare answers, a reward model learns their preferences, and the language model is tuned to score well on that learned reward.'],
    ['Distillation','Training a small model to imitate a larger one, so that much of the ability fits in something cheaper to run.'],
    ['Compute','Computing power, usually counted in graphics chips or the hours they run. Often the scarcest ingredient in training.'],
    ['GPU','Graphics processing unit. A chip built to do many small calculations at once, which is exactly what neural networks need.'],
    ['Evals and benchmarks','An eval is any systematic test of a model. A benchmark is a fixed public test set that lets models be compared.'],
    ['Contamination','Test questions, or close copies of them, appearing in the training data. It makes a model look better than it is.'],
    ['Double descent','The finding that error on unseen data can fall a second time once a model is large enough to fit its training data exactly.']]],
   ['Using it',[
    ['Inference','Running a finished model to get an output. The weights do not change. Every chat message you send is inference.'],
    ['Prompt','The text you give the model. Everything it produces is a continuation of that text.'],
    ['System prompt','Instructions the developer of an app places ahead of your message, setting the model’s role and rules.'],
    ['Temperature','A number that divides the model’s scores before they become probabilities. Below 1 makes the output more predictable, above 1 more varied.'],
    ['In-context learning','A model adapting to examples or instructions placed in its context window, with no change to its weights.'],
    ['Hallucination','A fluent but false statement. It comes partly from how pre-training works, since rare facts are hard to learn, and partly from training and testing that reward a confident guess over saying “I don’t know”.'],
    ['Chain of thought','Working that a model writes out before its final answer. It helps with problems that take several steps.'],
    ['Reasoning model','A model trained, mostly by reinforcement learning on checkable answers, to write a long chain of thought before it replies.'],
    ['Test-time compute','Computing spent while answering, by thinking longer or trying several times, as opposed to computing spent on training.'],
    ['Tool use','The model asking the software around it to do something it cannot do alone, such as run a search or read a file.'],
    ['Agent','A model that works in a loop: it chooses a step, uses a tool, reads the result and decides what to do next.'],
    ['Harness','The software around the model that makes an agent possible. It assembles the context, runs the tools and feeds results back.'],
    ['Skill','A packaged set of instructions, and sometimes scripts, that an agent loads only when a task calls for it.'],
    ['MCP','Model Context Protocol. An open standard for connecting AI applications to outside tools and data sources.'],
    ['Retrieval-augmented generation, RAG','Finding relevant documents first and placing them in the context window, so the model answers with the text in front of it.'],
    ['Cosine similarity','A score for how nearly two vectors point the same way: 1 for the same direction, 0 for unrelated ones.'],
    ['KV cache','The stored keys and values of earlier tokens, kept so the model does not recompute them for every new token.']]],
   ['Looking inside',[
    ['Mechanistic interpretability','Reverse-engineering what a trained network\u2019s internal parts compute.'],
    ['Superposition','A network storing more concepts than it has neurons by giving each one a direction that overlaps with the others.'],
    ['Sparse autoencoder','A second network trained to rewrite a model\u2019s activations as a longer list of features, few of which are active at once.']]],
   ['Safety',[
    ['Alignment','The work of getting a system to pursue what its makers and users intend, instead of something that only looks like it.'],
    ['Reward hacking, or specification gaming','Scoring well by the letter of the reward while missing its purpose.'],
    ['Sycophancy','A model\u2019s habit of agreeing with the person it is talking to, learned from people preferring answers that agree with them.'],
    ['Red teaming','Attacking a system on purpose, before release, to find what it can be made to do.'],
    ['Jailbreak','A prompt that gets a model to do something it was trained to refuse.'],
    ['Prompt injection','Instructions hidden in a web page, email or file that an AI system reads and then follows as if its user had written them.']]]
  ];
  G.forEach(function(g){var h=document.createElement('h3');h.textContent=g[0];root.appendChild(h);var dl=document.createElement('dl');
    g[1].forEach(function(t){var d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=t[0];dd.textContent=t[1];d.appendChild(dt);d.appendChild(dd);dl.appendChild(d);});root.appendChild(dl);});
})();
