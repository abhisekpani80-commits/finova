export type TriviaQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  explain: string;
};

export const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    question: "What does 'saving' mean?",
    options: ["Spending all your money today", "Keeping some money for later", "Lending money to friends", "Hiding money forever"],
    correctIndex: 1,
    explain: "Saving means keeping some money for the future instead of spending it all now.",
  },
  {
    question: "What is a 'need'?",
    options: ["A new video game", "A toy you saw on TV", "Food and warm clothes", "Candy at the store"],
    correctIndex: 2,
    explain: "Needs are things you can't live without — like food, shelter, and warm clothes.",
  },
  {
    question: "What is compound interest?",
    options: ["Interest on your interest", "A type of bank account", "Money you owe", "A kind of loan"],
    correctIndex: 0,
    explain: "Compound interest is when your interest earns its OWN interest — money growing on money!",
  },
  {
    question: "What is a budget?",
    options: ["A plan for your money", "A type of credit card", "Money you borrow", "A kind of tax"],
    correctIndex: 0,
    explain: "A budget is a plan that decides where your money goes before you spend it.",
  },
  {
    question: "What does 'investing' mean?",
    options: ["Spending money on toys", "Putting money to work to grow it", "Hiding money under a bed", "Giving money away"],
    correctIndex: 1,
    explain: "Investing means using money to buy things (like stocks) that can grow into MORE money.",
  },
  {
    question: "Why is an emergency fund important?",
    options: ["It's not important", "It covers surprise expenses", "It earns interest", "It impresses friends"],
    correctIndex: 1,
    explain: "An emergency fund keeps you safe when surprises like broken bikes or vet visits happen.",
  },
  {
    question: "What is diversification?",
    options: ["Putting all money in one stock", "Spreading money across many investments", "Spending money fast", "Saving only coins"],
    correctIndex: 1,
    explain: "Diversifying means spreading your money around so one failure doesn't sink you.",
  },
  {
    question: "What is profit?",
    options: ["Money you spend", "Revenue minus costs", "Money you borrow", "Money in your pocket"],
    correctIndex: 1,
    explain: "Profit = Revenue (money in) − Costs (money out). Positive profit = a healthy business!",
  },
  {
    question: "What is a dividend?",
    options: ["A type of candy", "A share of company profits paid to you", "Money you owe the bank", "A kind of tax"],
    correctIndex: 1,
    explain: "A dividend is a small share of a company's profits paid to its shareholders — passive income!",
  },
  {
    question: "What's the 50/30/20 rule?",
    options: ["50% needs, 30% wants, 20% savings", "50 coins, 30 coins, 20 coins", "50 days, 30 weeks, 20 months", "A pizza recipe"],
    correctIndex: 0,
    explain: "50% needs, 30% wants, 20% savings — a simple budgeting rule adults use.",
  },
  {
    question: "What is a 'want'?",
    options: ["Something you need to survive", "A lovely extra, not essential", "Money in the bank", "A type of bill"],
    correctIndex: 1,
    explain: "Wants are nice-to-haves — toys, treats, games. Lovely, but you can live without them.",
  },
  {
    question: "What does 'bartering' mean?",
    options: ["Trading items without money", "Buying things online", "Saving coins", "Paying with a card"],
    correctIndex: 0,
    explain: "Bartering is swapping things directly — before money existed, this is how people traded!",
  },
];

/** Get N random trivia questions */
export function getRandomTrivia(n: number): TriviaQuestion[] {
  const shuffled = [...TRIVIA_QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}
