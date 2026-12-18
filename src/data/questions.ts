// The question bank for the Kuwaiti TV shows round.
// Each game picks 5 of these at random and shuffles their answer choices.
// To add a question, add an entry with the question, the right answer and 3 wrong answers.

export type QuestionData = {
  question: string;
  correctAnswer: string;
  incorrectAnswers: [string, string, string];
};

export const KUWAITI_TV_QUESTIONS: QuestionData[] = [
  {
    question:
      "In the classic comedy \"Darb Al Zalag\" (درب الزلق), which actor played Hussain bin Aqool?",
    correctAnswer: "Abdulhussain Abdulredha",
    incorrectAnswers: ["Saad Al Faraj", "Khalid Al Nafisi", "Ghanim Al Saleh"],
  },
  {
    question: "In which year did \"Darb Al Zalag\" first air?",
    correctAnswer: "1977",
    incorrectAnswers: ["1965", "1986", "1994"],
  },
  {
    question:
      "\"Iftah Ya Simsim\" (افتح يا سمسم), made in Kuwait, is the Arabic version of which children's show?",
    correctAnswer: "Sesame Street",
    incorrectAnswers: ["The Muppet Show", "Barney & Friends", "Teletubbies"],
  },
  {
    question: "In \"Iftah Ya Simsim\", what kind of animal is Noman (نعمان)?",
    correctAnswer: "A camel",
    incorrectAnswers: ["A parrot", "A falcon", "A horse"],
  },
  {
    question:
      "The 2016 drama \"Saq Al Bamboo\" (ساق البامبو) is based on a prize-winning novel by which Kuwaiti author?",
    correctAnswer: "Saud Alsanousi",
    incorrectAnswers: ["Ismail Fahd Ismail", "Taleb Alrefai", "Laila Al-Othman"],
  },
  {
    question: "In which year did \"Iftah Ya Simsim\" first air?",
    correctAnswer: "1979",
    incorrectAnswers: ["1969", "1988", "1995"],
  },
  {
    question:
      "In \"Saq Al Bamboo\", the hero has a Kuwaiti father. Which country is his mother from?",
    correctAnswer: "The Philippines",
    incorrectAnswers: ["India", "Indonesia", "Thailand"],
  },
  {
    question: "The novel behind \"Saq Al Bamboo\" won which award in 2013?",
    correctAnswer: "The International Prize for Arabic Fiction",
    incorrectAnswers: ["The Nobel Prize in Literature", "The Booker Prize", "The Pulitzer Prize"],
  },
  {
    question: "Which nickname is the \"Darb Al Zalag\" star Abdulhussain Abdulredha known by?",
    correctAnswer: "Bu Adnan",
    incorrectAnswers: ["Bu Saad", "Bu Khalid", "Bu Fahad"],
  },
  {
    question: "Who played Saad, Hussain's brother, in \"Darb Al Zalag\"?",
    correctAnswer: "Saad Al Faraj",
    incorrectAnswers: ["Abdulhussain Abdulredha", "Khalid Al Nafisi", "Dawood Hussain"],
  },
];
