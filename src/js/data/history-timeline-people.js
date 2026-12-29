
/* ---------- history: the timeline and the people ---------- */
(function(){
  var track=document.getElementById('tl-track');if(!track)return;
  var Y0=1934,Y1=2027;
  /* id, year, who, title, text, field, tags, sources */
  var E=[
   ['turing36',1936,'Alan Turing','A machine that can compute anything computable','Turing describes an imaginary machine that reads and writes symbols on a tape by following simple rules, and shows that one such machine can carry out any calculation that can be written as a procedure. It captures the basic logic of the digital computer. During the Second World War he worked at Bletchley Park, where he helped design the Bombe machine used to break German codes.','mathematics','c',
     [['Alan Turing, Britannica','https://www.britannica.com/biography/Alan-Turing']]],
   ['mcp',1943,'Warren McCulloch and Walter Pitts','A neuron, written as logic','A neurophysiologist and a logician publish a model of the neuron as a switch that fires when enough of its inputs are on. They show that networks of these switches can compute logical expressions.','neuroscience and logic','',
     [['McCulloch and Pitts, A Logical Calculus of the Ideas Immanent in Nervous Activity, Bulletin of Mathematical Biophysics, 1943','https://doi.org/10.1007/BF02478259'],['Walter Pitts, Wikipedia','https://en.wikipedia.org/wiki/Walter_Pitts']]],
   ['edvac',1945,'John von Neumann','The stored-program computer','Von Neumann writes up a design in which a computer keeps its program in the same memory as its data, so it can be given a new job without being rewired. Nearly every computer since follows this design. The credit is disputed, because the report did not name J. Presper Eckert and John Mauchly, the engineers behind the ENIAC computer.','mathematics and engineering','c',
     [['First Draft of a Report on the EDVAC, Wikipedia','https://en.wikipedia.org/wiki/First_Draft_of_a_Report_on_the_EDVAC'],['John von Neumann, Britannica','https://www.britannica.com/biography/John-von-Neumann']]],
   ['transistor',1947,'John Bardeen, Walter Brattain and William Shockley','The transistor','At Bell Labs, the three physicists build the first transistor, a switch with no moving parts made from semiconductor material. A chip is transistors packed together, and a modern AI chip holds billions of them. They shared the 1956 Nobel Prize in Physics for it.','physics','c',
     [['The Nobel Prize in Physics 1956, nobelprize.org','https://www.nobelprize.org/prizes/physics/1956/summary/']]],
   ['shannon',1948,'Claude Shannon','Information gets a unit of measure','In A Mathematical Theory of Communication, Shannon shows that information can be measured and introduces the bit as its unit. In a 1951 follow-up he has a person guess the next letter of a passage from the text so far, and estimates that ordinary English is roughly 75 percent redundant. Predicting what comes next is the task language models are trained on today.','information theory','c',
     [['A Mathematical Theory of Communication, Wikipedia','https://en.wikipedia.org/wiki/A_Mathematical_Theory_of_Communication'],['Shannon, Prediction and Entropy of Printed English, Bell System Technical Journal, 1951','https://doi.org/10.1002/j.1538-7305.1951.tb01366.x'],['Full text of the 1951 paper (PDF)','https://sites.socsci.uci.edu/~rfutrell/teaching/itl-davis/readings/shannon1951prediction.pdf']]],
   ['hebb',1949,'Donald Hebb','Learning as changing connections','In his book The Organization of Behavior, the Canadian psychologist proposes that when one neuron repeatedly helps fire another, the connection between them grows stronger. Researchers still call a connection that learns this way a Hebb synapse.','psychology','',
     [['Brown, Donald O. Hebb and the Organization of Behavior, Molecular Brain, 2020 (free to read)','https://pmc.ncbi.nlm.nih.gov/articles/PMC7137474'],['Hebb, The Organization of Behavior, 2002 reprint, Routledge','https://www.routledge.com/The-Organization-of-Behavior-A-Neuropsychological-Theory/Hebb/p/book/9780805843002']]],
   ['turing50',1950,'Alan Turing','The Turing test','In the journal Mind, Turing sets aside the question “Can machines think?” as too vague to discuss and proposes a game in its place. A judge holds a typed conversation with a person and with a machine. If the judge cannot tell which is which, the machine has passed. People now call it the Turing test. Turing died in 1954, aged 41.','mathematics and philosophy','m',
     [['The Turing Test, Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/turing-test/'],['Computing Machinery and Intelligence, Wikipedia','https://en.wikipedia.org/wiki/Computing_Machinery_and_Intelligence'],['Alan Turing, Britannica','https://www.britannica.com/biography/Alan-Turing']]],
   ['dartmouth',1956,'John McCarthy, Marvin Minsky, Nathaniel Rochester and Claude Shannon','The field gets its name','The four organize a summer workshop at Dartmouth College. McCarthy’s proposal for it, written in 1955, is credited with introducing the name artificial intelligence. The workshop is treated as the founding of AI as a field of research.','computer science','',
     [['Dartmouth College, Artificial Intelligence Coined at Dartmouth','https://home.dartmouth.edu/about/artificial-intelligence-ai-coined-dartmouth'],['Dartmouth workshop, Wikipedia','https://en.wikipedia.org/wiki/Dartmouth_workshop']]],
   ['perceptron',1958,'Frank Rosenblatt','The perceptron learns from examples','At the Cornell Aeronautical Laboratory, the psychologist Frank Rosenblatt publishes the perceptron, a model in which what has been learned is stored in the strength of connections. His Mark I Perceptron machine, first shown publicly in 1960, looked at the world through a grid of 400 photocells.','psychology and engineering','',
     [['Rosenblatt, The Perceptron, Psychological Review, 1958','https://doi.org/10.1037/h0042519'],['Cornell University, Professor’s perceptron paved the way for AI','https://psychology.cornell.edu/news/professors-perceptron-paved-way-ai-60-years-too-soon'],['Perceptron, Wikipedia (Mark I hardware)','https://en.wikipedia.org/wiki/Perceptron']]],
   ['moore',1965,'Gordon Moore','Moore’s law','Moore, who went on to co-found Intel, observes in Electronics magazine that the number of components on a chip has been doubling every year. In 1975 he revised the pace to every two years. Decades of that doubling are why the computing needed to train large networks eventually became affordable.','chip design','c',
     [['Moore’s law, Wikipedia','https://en.wikipedia.org/wiki/Moore%27s_law'],['Gordon Moore, Britannica','https://www.britannica.com/biography/Gordon-Moore']]],
   ['eliza',1966,'Joseph Weizenbaum','ELIZA, an early chatbot','At MIT, Weizenbaum writes ELIZA, a program that holds a typed conversation by spotting keywords and rearranging the user’s own sentences into replies. Its best-known script, DOCTOR, plays a psychotherapist. It had no understanding of what was said. Weizenbaum later became a leading critic of AI.','computer science','m',
     [['ELIZA, Wikipedia','https://en.wikipedia.org/wiki/ELIZA'],['Joseph Weizenbaum, Wikipedia','https://en.wikipedia.org/wiki/Joseph_Weizenbaum']]],
   ['perceptrons',1969,'Marvin Minsky and Seymour Papert','The limits of one layer','Their book Perceptrons proves that a single layer of these neurons cannot learn some simple patterns, including exclusive-or. The book contributed to research turning away from neural networks in the 1970s, alongside funding cuts and the lack of a way to train networks with more layers.','mathematics','',
     [['Minsky and Papert, Perceptrons, MIT Press (reissue listing)','https://mitpressbookstore.mit.edu/book/9780262534772'],['Perceptrons (book), Wikipedia','https://en.wikipedia.org/wiki/Perceptrons_(book)']]],
   ['werbos',1974,'Paul Werbos','Backpropagation, on paper','Werbos’s Harvard PhD thesis is widely credited with proposing error backpropagation for training networks, though historians disagree on whether his first clear application to neural networks came here or in 1982. The idea has roots in 1960s control theory, and Seppo Linnainmaa published the general algorithm, reverse-mode automatic differentiation, in his 1970 master’s thesis.','applied mathematics','',
     [['Werbos, Beyond Regression, Harvard PhD thesis, 1974 (AITopics record)','https://aitopics.org/doc/classics:80951EF5'],['Schmidhuber, Who Invented Backpropagation?','https://people.idsia.ch/~juergen/who-invented-backpropagation.html'],['Paul Werbos, Wikipedia','https://en.wikipedia.org/wiki/Paul_Werbos'],['Seppo Linnainmaa, Wikipedia','https://en.wikipedia.org/wiki/Seppo_Linnainmaa']]],
   ['hopfield',1982,'John Hopfield','A physicist’s network','Hopfield describes a network that stores memories as stable states it settles into, so that part of a memory is enough to recall the whole. The model borrows the physics of atomic spins in magnetic materials.','physics','',
     [['Hopfield, Neural networks and physical systems with emergent collective computational abilities, PNAS, 1982 (free to read)','https://pmc.ncbi.nlm.nih.gov/articles/346238/'],['Nobel Prize in Physics 2024, press release','https://www.nobelprize.org/prizes/physics/2024/press-release/']]],
   ['boltzmann',1985,'Geoffrey Hinton, Terry Sejnowski and David Ackley','The Boltzmann machine','The three publish a learning rule for the Boltzmann machine, a network of on-off units whose behavior follows the statistical physics of magnetic materials. It builds on Hopfield’s network and can learn to recognize the characteristic features of a kind of data.','physics and computer science','h',
     [['Boltzmann machine, Wikipedia (cites Ackley, Hinton and Sejnowski, Cognitive Science, 1985)','https://en.wikipedia.org/wiki/Boltzmann_machine'],['Nobel Prize in Physics 2024, press release','https://www.nobelprize.org/prizes/physics/2024/press-release/']]],
   ['backprop',1986,'David Rumelhart, Geoffrey Hinton and Ronald Williams','Backpropagation works','Their paper in Nature describes back-propagation, which repeatedly adjusts the weights to shrink the gap between what the network outputs and what it should output. The hidden units come to represent useful features of the task, something the perceptron’s learning rule could not do.','cognitive science and computer science','h',
     [['Rumelhart, Hinton and Williams, Learning representations by back-propagating errors, Nature, 1986','https://doi.org/10.1038/323533a0']]],
   ['lecun',1989,'Yann LeCun and colleagues','Reading handwriting','At Bell Labs, LeCun’s group trains a network with backpropagation to read handwritten zip code digits supplied by the US Postal Service. By 2001 a descendant of that network was estimated to read about 10 percent of all checks in the United States.','computer science','',
     [['LeCun et al., Backpropagation Applied to Handwritten Zip Code Recognition, Neural Computation, 1989','https://doi.org/10.1162/neco.1989.1.4.541'],['LeNet, Wikipedia (check reading)','https://en.wikipedia.org/wiki/LeNet']]],
   ['web',1989,'Tim Berners-Lee','The World Wide Web','Berners-Lee, a British scientist working at CERN, invents the World Wide Web. In 1993 CERN makes the software free for anyone to use. The public web pages written over the next three decades became a large part of the text that language models learn from.','computing at a physics lab','c',
     [['CERN, A short history of the Web','https://home.cern/science/computing/the-birth-of-the-web/short-history-web/']]],
   ['lstm',1997,'Sepp Hochreiter and Jürgen Schmidhuber','Long short-term memory','They publish the LSTM, a recurrent network that can learn to hold information across long gaps in a sequence, which earlier designs could not. Recurrent networks like it led language tasks such as translation until the Transformer arrived.','computer science','',
     [['Hochreiter and Schmidhuber, Long Short-Term Memory, Neural Computation, 1997','https://doi.org/10.1162/neco.1997.9.8.1735']]],
   ['deepblue',1997,'IBM’s Deep Blue and Garry Kasparov','A computer beats the world chess champion','In May 1997, IBM’s Deep Blue beats world champion Garry Kasparov 3.5 to 2.5 in a six-game rematch. Deep Blue was not a neural network. It won by searching, checking 200 million chess positions every second.','computer science and chip design','m',
     [['IBM, Deep Blue','https://www.ibm.com/history/deep-blue'],['Garry Kasparov, Wikipedia','https://en.wikipedia.org/wiki/Garry_Kasparov']]],
   ['dbn',2006,'Geoffrey Hinton, Simon Osindero and Yee-Whye Teh','Deep networks become trainable','Working at the University of Toronto, the three show how to train a network with many layers by training it one layer at a time. It was one of the first deep learning methods that worked.','computer science','h',
     [['Hinton, Osindero and Teh, A fast learning algorithm for deep belief nets, Neural Computation, 2006','https://doi.org/10.1162/neco.2006.18.7.1527'],['Deep belief network, Wikipedia','https://en.wikipedia.org/wiki/Deep_belief_network']]],
   ['cuda',2007,'Nvidia','Graphics cards become general-purpose','Nvidia releases CUDA, software that lets programmers use a graphics card for general calculation as well as for drawing video-game images. Training a neural network is mostly arithmetic on large grids of numbers, which a graphics card can do in parallel. AlexNet, five years later, was trained this way.','chip design','c',
     [['CUDA, Wikipedia','https://en.wikipedia.org/wiki/CUDA']]],
   ['imagenet',2009,'Fei-Fei Li and collaborators','ImageNet','Li’s team presents ImageNet with 3.2 million hand-labeled images. It later grew to more than 14 million in over 20,000 categories. An annual contest on it began in 2010. Datasets this large gave neural networks enough examples to learn from.','computer science','',
     [['Deng et al., ImageNet: A Large-Scale Hierarchical Image Database, CVPR, 2009','https://doi.org/10.1109/CVPR.2009.5206848'],['ImageNet, Wikipedia','https://en.wikipedia.org/wiki/ImageNet']]],
   ['watson',2011,'IBM’s Watson','A computer wins Jeopardy!','In a televised match in February 2011, IBM’s Watson beats Brad Rutter and Ken Jennings, the quiz show’s two top champions. Watson answered questions posed in everyday language and was not connected to the internet.','computer science','m',
     [['IBM, Watson, Jeopardy! champion','https://www.ibm.com/history/watson-jeopardy']]],
   ['alexnet',2012,'Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton','AlexNet','Two of Hinton’s students at the University of Toronto build a deep convolutional network with 60 million parameters and train it on two NVIDIA GTX 580 graphics cards. It wins the ImageNet contest with a top-five error of 15.3 percent. The second-best entry scored 26.2.','chip design and computer science','h',
     [['Krizhevsky, Sutskever and Hinton, ImageNet Classification with Deep Convolutional Neural Networks, NeurIPS, 2012','https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html']]],
   ['word2vec',2013,'Tomas Mikolov and colleagues at Google','Words become vectors','Mikolov, Kai Chen, Greg Corrado and Jeffrey Dean publish word2vec, an efficient way to turn each word into a list of numbers learned from very large amounts of text. Words that are used in similar ways end up with similar numbers.','computer science and linguistics','',
     [['Mikolov et al., Efficient Estimation of Word Representations in Vector Space, arXiv, 2013','https://arxiv.org/abs/1301.3781']]],
   ['resnet',2015,'Kaiming He and colleagues at Microsoft Research','Residual networks','Their ResNet design adds shortcut connections that let a signal skip past layers. That keeps gradients from vanishing and makes networks with more than a hundred layers trainable. The same shortcuts are built into every Transformer.','computer science','',
     [['He et al., Deep Residual Learning for Image Recognition, arXiv, 2015','https://arxiv.org/abs/1512.03385']]],
   ['alphago',2016,'Google DeepMind and Lee Sedol','A computer beats a Go champion','In Seoul, AlphaGo beats Lee Sedol, one of the world’s best Go players, 4 games to 1. It was built at Google DeepMind, the lab co-founded by Demis Hassabis. Unlike Deep Blue, AlphaGo learned. Its neural networks first imitated human expert games, then improved through reinforcement learning by playing against themselves.','computer science','m',
     [['AlphaGo versus Lee Sedol, Wikipedia','https://en.wikipedia.org/wiki/AlphaGo_versus_Lee_Sedol']]],
   ['transformer',2017,'Ashish Vaswani and seven co-authors, most at Google','The Transformer','Their paper Attention Is All You Need introduces the Transformer, a design built only on attention, with no recurrence. It processes the words of a passage in parallel and lets each word draw on every other. The large language models that followed are built on it.','computer science','',
     [['Vaswani et al., Attention Is All You Need, arXiv, 2017','https://arxiv.org/abs/1706.03762']]],
   ['turingaward',2018,'Yoshua Bengio, Geoffrey Hinton and Yann LeCun','The Turing Award for deep learning','The three share the 2018 A.M. Turing Award, computing’s highest honor, announced in March 2019, for breakthroughs that made deep neural networks a critical component of computing. The award is named for Alan Turing.','computer science','h',
     [['ACM A.M. Turing Award, Geoffrey Hinton','https://amturing.acm.org/award_winners/hinton_4791679.cfm']]],
   ['gpt3',2020,'OpenAI','GPT-3','A Transformer with 175 billion parameters, trained only to predict the next token, turns out to perform new tasks from a few examples placed in its prompt, with no further training. This is called in-context learning.','computer science','',
     [['Brown et al., Language Models are Few-Shot Learners, arXiv, 2020','https://arxiv.org/abs/2005.14165']]],
   ['ddpm',2020,'Jonathan Ho, Ajay Jain and Pieter Abbeel at Berkeley','Pictures out of noise','They show that a network trained only to remove noise can generate sharp images by starting from pure noise and cleaning it up over 1,000 steps. The idea, called diffusion, dates from 2015 and was inspired by the physics of particles spreading out. DALL\u00b7E 2 and Stable Diffusion, both released in 2022, were built on it.','physics and computer science','',
     [['Ho, Jain and Abbeel, Denoising Diffusion Probabilistic Models, arXiv, 2020','https://arxiv.org/abs/2006.11239'],['Sohl-Dickstein et al., Deep Unsupervised Learning using Nonequilibrium Thermodynamics, arXiv, 2015','https://arxiv.org/abs/1503.03585'],['Carlini et al., Extracting Training Data from Diffusion Models, arXiv, 2023','https://arxiv.org/abs/2301.13188']]],
   ['chatgpt',2022,'OpenAI','ChatGPT','On November 30, OpenAI releases ChatGPT, a chat interface to a GPT-3.5 model fine-tuned with reinforcement learning from human feedback. UBS analysts estimated it reached 100 million monthly users in January 2023, two months after launch.','engineering','m',
     [['OpenAI, Introducing ChatGPT','https://openai.com/index/chatgpt/'],['Reuters, ChatGPT sets record for fastest-growing user base, February 2023 (via Yahoo Finance)','https://finance.yahoo.com/news/1-chatgpt-sets-record-fastest-051929384.html'],['ChatGPT, Wikipedia (release date)','https://en.wikipedia.org/wiki/ChatGPT']]],
   ['o1',2024,'OpenAI','A model that thinks first','OpenAI releases o1, a language model trained with reinforcement learning to write out a long chain of reasoning before it answers. On a qualifying exam for the USA Math Olympiad it averages 74 percent, against 12 percent for the company\u2019s earlier GPT-4o. Accuracy keeps improving when the model is given more time to think.','computer science','',
     [['OpenAI, Learning to reason with LLMs, September 2024','https://openai.com/index/learning-to-reason-with-llms/']]],
   ['nobel',2024,'John Hopfield and Geoffrey Hinton','A Nobel Prize in Physics','The physics prize goes to Hopfield and Hinton for discoveries and inventions that enable machine learning with artificial neural networks. The same year, half of the chemistry prize goes to Demis Hassabis and John Jumper of Google DeepMind for AlphaFold2, an AI model that predicts protein structures.','physics and chemistry','hm',
     [['The Nobel Prize in Physics 2024, nobelprize.org','https://www.nobelprize.org/prizes/physics/2024/summary/'],['The Nobel Prize in Chemistry 2024, nobelprize.org','https://www.nobelprize.org/prizes/chemistry/2024/summary/']]],
   ['r1',2025,'DeepSeek','Reasoning learned by reinforcement','DeepSeek’s R1-Zero model shows that step-by-step reasoning can be improved with reinforcement learning alone, using rewards a computer can check, such as whether a final answer is correct. The released R1 model adds a small amount of supervised starting data before the reinforcement learning.','computer science','',
     [['DeepSeek-AI, DeepSeek-R1, arXiv, 2025','https://arxiv.org/abs/2501.12948']]]
  ];
  function pos(y){return((y-Y0)/(Y1-Y0)*100)+'%';}
  [[1974,1980],[1987,1993]].forEach(function(w){var d=document.createElement('div');d.className='tl-band';d.style.left=pos(w[0]);d.style.width=((w[1]-w[0])/(Y1-Y0)*100)+'%';d.innerHTML='<span>AI winter</span>';track.appendChild(d);});
  for(var y=1940;y<=2020;y+=10){var tk=document.createElement('span');tk.className='tl-tick';tk.style.left=pos(y);tk.textContent=y;track.appendChild(tk);}
  var seen={};
  var dots=E.map(function(e,i){var b=document.createElement('button');b.type='button';b.className='tl-dot'+(seen[e[1]]?' up':'');seen[e[1]]=1;b.style.left=pos(e[1]);b.setAttribute('aria-label',e[1]+', '+e[3]);b.addEventListener('click',function(){if(list.indexOf(i)<0)setFilter('all');select(i,true);});track.appendChild(b);return b;});
  var card=document.getElementById('tl-card'),prev=document.getElementById('tl-prev'),next=document.getElementById('tl-next'),count=document.getElementById('tl-count'),sc=document.getElementById('tl-scroll'),cur=0,list=[],fbtns=document.querySelectorAll('#tl-filter [data-f]');
  function setFilter(f){list=[];E.forEach(function(e,i){if(f==='all'||e[6].indexOf(f)>=0)list.push(i);});
    fbtns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===f?'true':'false');});
    dots.forEach(function(d,i){d.classList.toggle('dim',list.indexOf(i)<0);});}
  function select(i,scroll){cur=i;var e=E[cur],at=list.indexOf(cur);
    dots.forEach(function(d,k){if(k===cur)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});
    card.innerHTML='';
    var yr=document.createElement('div');yr.className='tl-year';yr.textContent=e[1];
    var who=document.createElement('div');who.className='tl-who';who.textContent=e[2];
    var h=document.createElement('h3');h.textContent=e[3];
    var p=document.createElement('p');p.textContent=e[4];
    var f=document.createElement('p');f.className='tl-field';f.textContent='Came from '+e[5];
    var sh=document.createElement('p');sh.className='tl-srch';sh.textContent=e[7].length>1?'Sources for further study':'Source for further study';
    var src=document.createElement('ul');src.className='tl-src';
    e[7].forEach(function(x){var li=document.createElement('li'),a=document.createElement('a');a.href=x[1];a.target='_blank';a.rel='noopener';a.textContent=x[0];li.appendChild(a);src.appendChild(li);});
    [yr,who,h,p,f,sh,src].forEach(function(n){card.appendChild(n);});
    prev.disabled=at<=0;next.disabled=at>=list.length-1;count.textContent=(at+1)+' of '+list.length;
    if(scroll){var d=dots[cur];sc.scrollTo({left:d.offsetLeft+22-sc.clientWidth/2,behavior:RM?'auto':'smooth'});}
  }
  function step(k){var at=list.indexOf(cur)+k;if(at>=0&&at<list.length)select(list[at],true);}
  fbtns.forEach(function(b){b.addEventListener('click',function(){setFilter(b.dataset.f);select(list.indexOf(cur)>=0?cur:list[0],true);});});
  prev.addEventListener('click',function(){step(-1);});next.addEventListener('click',function(){step(1);});
  document.getElementById('tl').addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){step(-1);e.preventDefault();}else if(e.key==='ArrowRight'){step(1);e.preventDefault();}});
  setFilter('all');select(0,false);

  /* the people: name, born, died (0 = living), what for, source label, url, timeline entry ids */
  var WP='https://en.wikipedia.org/wiki/',NP='https://www.nobelprize.org/prizes/';
  var P=[
   ['Alan Turing',1912,1954,'Defined what a computer can compute with his universal machine of 1936, helped break German codes at Bletchley Park, and proposed the Turing test in 1950.','Britannica','https://www.britannica.com/biography/Alan-Turing',['turing36','turing50']],
   ['Warren McCulloch',1898,1969,'Neurophysiologist. Co-wrote the 1943 paper that first described a neuron mathematically.','Wikipedia',WP+'Warren_Sturgis_McCulloch',['mcp']],
   ['Walter Pitts',1923,1969,'Logician. Co-wrote the 1943 paper. The simple neuron it describes is still called the McCulloch-Pitts neuron.','Wikipedia',WP+'Walter_Pitts',['mcp']],
   ['John von Neumann',1903,1957,'Mathematician. One of the inventors of the stored-program computer, the design computers still use.','Britannica','https://www.britannica.com/biography/John-von-Neumann',['edvac']],
   ['John Bardeen',1908,1991,'Physicist at Bell Labs. Shared the 1956 Nobel Prize in Physics for the transistor.','nobelprize.org',NP+'physics/1956/bardeen/facts/',['transistor']],
   ['Walter Brattain',1902,1987,'Physicist at Bell Labs. Shared the 1956 Nobel Prize in Physics for the transistor.','nobelprize.org',NP+'physics/1956/brattain/facts/',['transistor']],
   ['William Shockley',1910,1989,'Physicist at Bell Labs. Shared the 1956 Nobel Prize in Physics for the transistor.','nobelprize.org',NP+'physics/1956/shockley/facts/',['transistor']],
   ['Claude Shannon',1916,2001,'Founded information theory in 1948 and laid the theoretical groundwork for digital circuits. Helped organize the Dartmouth workshop.','Britannica','https://www.britannica.com/biography/Claude-Shannon',['shannon','dartmouth']],
   ['Donald Hebb',1904,1985,'Canadian psychologist. Proposed that learning and memory are changes in the connections between neurons.','Wikipedia',WP+'Donald_O._Hebb',['hebb']],
   ['John McCarthy',1927,2011,'Gave artificial intelligence its name and created the Lisp programming language.','Wikipedia',WP+'John_McCarthy_(computer_scientist)',['dartmouth']],
   ['Marvin Minsky',1927,2016,'Co-founded MIT’s AI lab, helped organize the Dartmouth workshop, and co-wrote Perceptrons.','Wikipedia',WP+'Marvin_Minsky',['dartmouth','perceptrons']],
   ['Frank Rosenblatt',1928,1971,'Psychologist. Developed the perceptron, a neural network machine that could learn.','Wikipedia',WP+'Frank_Rosenblatt',['perceptron']],
   ['Gordon Moore',1929,2023,'Co-founded Intel. Moore’s law is his observation that the number of transistors on a chip keeps doubling.','Britannica','https://www.britannica.com/biography/Gordon-Moore',['moore']],
   ['Joseph Weizenbaum',1923,2008,'Created the ELIZA chatbot at MIT and later became a leading critic of AI.','Wikipedia',WP+'Joseph_Weizenbaum',['eliza']],
   ['Seymour Papert',1928,2016,'Co-wrote Perceptrons with Minsky and co-invented the Logo programming language.','Wikipedia',WP+'Seymour_Papert',['perceptrons']],
   ['Paul Werbos',1947,0,'Described training neural networks by backpropagation in his 1974 Harvard dissertation.','Wikipedia',WP+'Paul_Werbos',['werbos']],
   ['Seppo Linnainmaa',1945,0,'Finnish mathematician. Introduced reverse-mode automatic differentiation, the method underneath backpropagation, in 1970.','Wikipedia',WP+'Seppo_Linnainmaa',['werbos']],
   ['John Hopfield',1933,0,'Physicist. Developed the Hopfield network in 1982 and shared the 2024 Nobel Prize in Physics.','nobelprize.org',NP+'physics/2024/hopfield/facts/',['hopfield','nobel']],
   ['Geoffrey Hinton',1947,0,'Co-invented the Boltzmann machine, helped establish backpropagation, and led the Toronto group behind deep belief nets and AlexNet. 2018 Turing Award and 2024 Nobel Prize in Physics.','nobelprize.org',NP+'physics/2024/hinton/facts/',['boltzmann','backprop','dbn','alexnet','turingaward','nobel']],
   ['Terry Sejnowski',1947,0,'Computational neuroscientist. Co-invented the Boltzmann machine with Hinton.','Wikipedia',WP+'Terry_Sejnowski',['boltzmann']],
   ['David Rumelhart',1942,2011,'Psychologist. First author of the 1986 backpropagation paper.','Wikipedia',WP+'David_Rumelhart',['backprop']],
   ['Ronald Williams',1945,2024,'Co-author of the 1986 backpropagation paper. Also invented REINFORCE, an algorithm used in reinforcement learning.','Wikipedia',WP+'Ronald_J._Williams',['backprop']],
   ['Yann LeCun',1960,0,'Developed convolutional neural networks, including LeNet. Shared the 2018 Turing Award.','Wikipedia',WP+'Yann_LeCun',['lecun','turingaward']],
   ['Tim Berners-Lee',1955,0,'Invented the World Wide Web at CERN, along with HTML, the URL and HTTP.','Wikipedia',WP+'Tim_Berners-Lee',['web']],
   ['Sepp Hochreiter',1967,0,'Developed the LSTM network with Schmidhuber.','Wikipedia',WP+'Sepp_Hochreiter',['lstm']],
   ['Jürgen Schmidhuber',1963,0,'Co-author of the LSTM, which was dominant for language tasks in the 2010s.','Wikipedia',WP+'J%C3%BCrgen_Schmidhuber',['lstm']],
   ['Garry Kasparov',1963,0,'World chess champion from 1985 to 2000. Lost the 1997 match to Deep Blue.','Wikipedia',WP+'Garry_Kasparov',['deepblue']],
   ['Fei-Fei Li',1976,0,'Started ImageNet, the labeled image collection behind the advances in computer vision in the 2010s.','Wikipedia',WP+'Fei-Fei_Li',['imagenet']],
   ['Alex Krizhevsky',0,0,'Co-developed AlexNet as a student in Hinton’s group.','Wikipedia',WP+'Alex_Krizhevsky',['alexnet']],
   ['Ilya Sutskever',1986,0,'Co-created AlexNet and later co-founded OpenAI.','Wikipedia',WP+'Ilya_Sutskever',['alexnet']],
   ['Tomas Mikolov',1982,0,'Led the 2013 word2vec work on learning word vectors from text.','Wikipedia',WP+'Tom%C3%A1%C5%A1_Mikolov',['word2vec']],
   ['Lee Sedol',1983,0,'Go professional who played the 2016 match against AlphaGo.','Wikipedia',WP+'Lee_Sedol',['alphago']],
   ['Demis Hassabis',1976,0,'Co-founder of Google DeepMind, the lab behind AlphaGo and AlphaFold2. Shared the 2024 Nobel Prize in Chemistry.','nobelprize.org',NP+'chemistry/2024/hassabis/facts/',['alphago','nobel']],
   ['Ashish Vaswani',1980,0,'First-listed author of the 2017 paper that introduced the Transformer.','Wikipedia',WP+'Ashish_Vaswani',['transformer']],
   ['Yoshua Bengio',1964,0,'Deep learning pioneer. Shared the 2018 Turing Award with Hinton and LeCun.','Wikipedia',WP+'Yoshua_Bengio',['turingaward']],
   ['John Jumper',1985,0,'Developed AlphaFold2 with Hassabis at Google DeepMind. Shared the 2024 Nobel Prize in Chemistry.','nobelprize.org',NP+'chemistry/2024/jumper/facts/',['nobel']]
  ];
  var ul=document.getElementById('ppl'),byId={};E.forEach(function(e,i){byId[e[0]]=i;});
  P.forEach(function(q){var li=document.createElement('li');
    var h=document.createElement('h3');h.textContent=q[0];
    var yrs=document.createElement('span');yrs.className='yrs';yrs.textContent=q[2]?q[1]+' to '+q[2]:(q[1]?'born '+q[1]:'birth year not listed');
    var st=document.createElement('span');st.className='st'+(q[2]?'':' live');st.textContent=q[2]?'Deceased':'Living';
    var p=document.createElement('p');p.textContent=q[3];
    var more=document.createElement('div');more.className='more';
    var a=document.createElement('a');a.href=q[5];a.target='_blank';a.rel='noopener';a.textContent='Learn more at '+q[4];more.appendChild(a);
    q[6].forEach(function(id){var b=document.createElement('button');b.type='button';b.className='yr';b.textContent=E[byId[id]][1];b.setAttribute('aria-label','Show '+E[byId[id]][1]+' on the timeline: '+E[byId[id]][3]);
      b.addEventListener('click',function(){setFilter('all');select(byId[id],true);document.getElementById('tl').scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});});more.appendChild(b);});
    [h,yrs,st,p,more].forEach(function(n){li.appendChild(n);});ul.appendChild(li);});
})();
