export const cases = [
  {
    id: "workbench",
    zh: {
      tab: "工作台",
      question: "同一项研究，三个工作区",
      context: "最初每位「数字同事」都有自己的工作区。从报价到写报告，再到质量审核，手里还是那一项研究，人已经换了三个地方。",
      decision: "我把原型的入口改成了项目。进了项目再选任务，系统去找相应的 Agent。换个人接手，也知道上一个人把东西留在了哪儿。",
    },
    en: {
      tab: "Workbench",
      question: "One study in three places",
      context: "Each AI assistant had its own workspace. By the time you’d prepared a quote, written a report and sent it for review, you’d been to three places for the same study.",
      decision: "I rearranged the prototype around projects. Pick a task within a study and the system calls the right agent. Anyone taking over knows where to look for the work so far.",
    },
    links: [
      { label: "打开原型", zh: "工作台原型", en: "Open prototype" },
      { label: "GitHub", zh: "工作台源码", en: "Source code" },
    ],
  },
  {
    id: "knowledge",
    zh: {
      tab: "知识库",
      question: "从一架书里找出一页",
      context: "去图书馆查一个问题，我会先挑几本可能有用的书，翻翻目录，找到相关的章节。我们的知识库也是这样往下找的。",
      decision: "再往下，就要一页页读了。把每一页和用户原来的问题放在一起，交给 jev 评一评有多相关。系统再细读得分靠前的几页，给出结论。",
    },
    en: {
      tab: "Knowledge base",
      question: "From a shelf to a page",
      context: "At a library I’d pick out a few promising books, turn to their contents pages and find the relevant chapters. That’s how our search starts, too.",
      decision: "We pair each candidate page with the original question. jev scores each pair for relevance. The system then reads the highest-ranked pages to arrive at an answer.",
    },
    links: [],
  },
  {
    id: "qa",
    zh: {
      tab: "QA 审核",
      question: "「这里」是哪儿？",
      context: "试想一份报告里有条意见，写着「这里再核对一下」。隔几天回来改，光是找到那一页就要花好一会儿。",
      decision: "做 QA 审核时，我们用了画布标注。审阅的人可以直接在原页上圈出有疑问的位置，把意见留在旁边。接到这条意见的人，能看见它指的是哪一处。",
    },
    en: {
      tab: "QA review",
      question: "Where exactly is “here”?",
      context: "Imagine opening a report days later and finding a comment that says “Check this again.” What was the reviewer looking at?",
      decision: "We used a canvas for QA. Reviewers can mark the spot on the page and leave a note beside it, so the next reader sees the passage and the comment together.",
    },
    links: [],
  },
  {
    id: "eval",
    zh: {
      tab: "自动化评测",
      question: "什么样的回答，算答对了？",
      context: "自动化评测（Eval）让我们能一遍遍跑同一套基准测试（Benchmark）。我在意的还有出题这一步。题里少问一件事，往后跑多少遍也看不见它。",
      decision: "拿知识库来说，假如结论碰巧对了，引的那一页却根本没讲这件事，这一题给几分？我希望评测能把这种差别也留住。",
    },
    en: {
      tab: "Evals",
      question: "What counts as a good answer?",
      context: "The part of automated evaluation I keep coming back to is writing the test. The tasks we pick and what we accept as a pass shape what we can learn each time we run the benchmark.",
      decision: "Take the knowledge base. If the answer happens to be right, but the cited page says nothing about it, how much credit would you give it? I want the test to catch that distinction.",
    },
    links: [],
  },
  {
    id: "dmpk",
    zh: {
      tab: "DMPK 报价",
      question: "报价单上圈出的一行",
      context: "设计 DMPK 报价助手时，我老在想，假如客户回了一封很短的邮件，只圈出其中一行，商务同事要怎么把这笔钱讲明白？",
      decision: "我把参数分组，方便一项项对着费用查。金额由系统按定价规则算，模型负责读参数、解释结果。",
    },
    en: {
      tab: "DMPK quotes",
      question: "One line circled in a quote",
      context: "While designing the DMPK quoting assistant, I kept picturing a reply from a client. Just the quote, with one line circled. What would the sales team need to explain that charge?",
      decision: "I grouped the inputs so the team could check them against each charge. The system applies the pricing rules. The model interprets the inputs and explains the result.",
    },
    links: [{ label: "报价源码", zh: "查看报价源码", en: "View quote source code" }],
  },
  {
    id: "oncology",
    zh: {
      tab: "肿瘤报价",
      question: "两份报价，能共用多少设计？",
      context: "除了 DMPK 报价助手，我们还做了肿瘤研究报价助手。把两份报价并排放在桌上，我想比较一下，哪些问题两边都会问。",
      decision: "哪些信息可以沿用同一张表？又有哪些地方，得先请做这项研究的人把话讲完，才知道该怎么问？",
    },
    en: {
      tab: "Oncology quotes",
      question: "How much can two quotes share?",
      context: "We also worked on a quoting assistant for oncology studies. Putting it next to the DMPK assistant raises a design question.",
      decision: "Which parts of the same form would work for both? And where would we need to hear from the people doing the research before we even knew what to ask?",
    },
    links: [],
  },
  {
    id: "report",
    zh: {
      tab: "肿瘤报告",
      question: "报告还在草稿阶段",
      context: "做肿瘤报告助手时，我有点怕那种从头顺到尾的草稿。原始材料里有一处拿不准，模型也能写出一句很像结论的话。",
      decision: "我把校验放在起草之前。材料上传后，系统先标出风险，再由模型写初稿。专家团队复核这一步，我单独留了出来。",
    },
    en: {
      tab: "Oncology reports",
      question: "Still a draft",
      context: "What worried me about an AI draft of an oncology report was how easy it could be to read. A detail still in doubt in the source material might sound settled by the end of a sentence.",
      decision: "In my prototype the system checks the uploaded material and flags potential problems before the model writes a draft. I kept a separate review step for the experts.",
    },
    links: [
      { label: "报告原型", zh: "打开肿瘤报告原型", en: "Open report prototype" },
      { label: "报告源码", zh: "查看报告源码", en: "View report code" },
    ],
  },
] as const;

export type BioAZProjectId = typeof cases[number]["id"];
export const bioAZProjectCount = cases.length;
