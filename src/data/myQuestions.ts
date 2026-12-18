import type { QuestionData } from "@/lib/trivia";
import { MORE_QUESTIONS } from "./moreQuestions";

/*
 * Your own question bank: used for "My questions", and as a backup when
 * Open Trivia DB can't be reached.
 *
 * Each question has the question, the right answer, three wrong answers, a
 * category and a difficulty. Categories use Open Trivia DB's names, so the
 * backup can match the category the player picked.
 */

const TV = "Entertainment: Television";
const GEO = "Geography";
const SCIENCE = "Science & Nature";
const GENERAL = "General Knowledge";
const SPORTS = "Sports";

const FIRST_QUESTIONS: QuestionData[] = [
  // ---------- Kuwaiti TV ----------
  {
    category: TV,
    difficulty: "medium",
    question: 'In the classic comedy "Darb Al Zalag" (درب الزلق), which actor played Hussain bin Aqool?',
    correctAnswer: "Abdulhussain Abdulredha",
    incorrectAnswers: ["Saad Al Faraj", "Khalid Al Nafisi", "Ghanim Al Saleh"],
  },
  {
    category: TV,
    difficulty: "hard",
    question: 'In which year did "Darb Al Zalag" first air?',
    correctAnswer: "1977",
    incorrectAnswers: ["1965", "1986", "1994"],
  },
  {
    category: TV,
    difficulty: "easy",
    question: '"Iftah Ya Simsim" (افتح يا سمسم), made in Kuwait, is the Arabic version of which children\'s show?',
    correctAnswer: "Sesame Street",
    incorrectAnswers: ["The Muppet Show", "Barney & Friends", "Teletubbies"],
  },
  {
    category: TV,
    difficulty: "easy",
    question: 'In "Iftah Ya Simsim", what kind of animal is Noman (نعمان)?',
    correctAnswer: "A camel",
    incorrectAnswers: ["A parrot", "A falcon", "A horse"],
  },
  {
    category: TV,
    difficulty: "medium",
    question: 'The 2016 drama "Saq Al Bamboo" (ساق البامبو) is based on a prize-winning novel by which Kuwaiti author?',
    correctAnswer: "Saud Alsanousi",
    incorrectAnswers: ["Ismail Fahd Ismail", "Taleb Alrefai", "Laila Al-Othman"],
  },
  {
    category: TV,
    difficulty: "hard",
    question: 'In which year did "Iftah Ya Simsim" first air?',
    correctAnswer: "1979",
    incorrectAnswers: ["1969", "1988", "1995"],
  },
  {
    category: TV,
    difficulty: "medium",
    question: 'In "Saq Al Bamboo", the hero has a Kuwaiti father. Which country is his mother from?',
    correctAnswer: "The Philippines",
    incorrectAnswers: ["India", "Indonesia", "Thailand"],
  },
  {
    category: TV,
    difficulty: "hard",
    question: 'The novel behind "Saq Al Bamboo" won which award in 2013?',
    correctAnswer: "The International Prize for Arabic Fiction",
    incorrectAnswers: ["The Nobel Prize in Literature", "The Booker Prize", "The Pulitzer Prize"],
  },
  {
    category: TV,
    difficulty: "medium",
    question: 'Which nickname is the "Darb Al Zalag" star Abdulhussain Abdulredha known by?',
    correctAnswer: "Bu Adnan",
    incorrectAnswers: ["Bu Saad", "Bu Khalid", "Bu Fahad"],
  },
  {
    category: TV,
    difficulty: "hard",
    question: 'Who played Saad, Hussain\'s brother, in "Darb Al Zalag"?',
    correctAnswer: "Saad Al Faraj",
    incorrectAnswers: ["Abdulhussain Abdulredha", "Khalid Al Nafisi", "Dawood Hussain"],
  },

  // ---------- More TV ----------
  {
    category: TV,
    difficulty: "easy",
    question: "Which show's friends hang out at the coffee shop Central Perk?",
    correctAnswer: "Friends",
    incorrectAnswers: ["Seinfeld", "How I Met Your Mother", "The Big Bang Theory"],
  },
  {
    category: TV,
    difficulty: "easy",
    question: 'In which town do "The Simpsons" live?',
    correctAnswer: "Springfield",
    incorrectAnswers: ["Shelbyville", "Quahog", "South Park"],
  },
  {
    category: TV,
    difficulty: "medium",
    question: 'In "Breaking Bad", which subject does Walter White teach?',
    correctAnswer: "Chemistry",
    incorrectAnswers: ["Physics", "Biology", "Mathematics"],
  },
  {
    category: TV,
    difficulty: "medium",
    question: 'In "Game of Thrones", which house\'s words are "Winter Is Coming"?',
    correctAnswer: "House Stark",
    incorrectAnswers: ["House Lannister", "House Targaryen", "House Baratheon"],
  },
  {
    category: TV,
    difficulty: "hard",
    question: 'Which network first aired "The Sopranos"?',
    correctAnswer: "HBO",
    incorrectAnswers: ["AMC", "Showtime", "FX"],
  },

  // ---------- Geography ----------
  {
    category: GEO,
    difficulty: "easy",
    question: "What is the capital of Kuwait?",
    correctAnswer: "Kuwait City",
    incorrectAnswers: ["Riyadh", "Doha", "Manama"],
  },
  {
    category: GEO,
    difficulty: "easy",
    question: "What is the largest ocean on Earth?",
    correctAnswer: "The Pacific Ocean",
    incorrectAnswers: ["The Atlantic Ocean", "The Indian Ocean", "The Arctic Ocean"],
  },
  {
    category: GEO,
    difficulty: "easy",
    question: "On which continent is Egypt?",
    correctAnswer: "Africa",
    incorrectAnswers: ["Asia", "Europe", "South America"],
  },
  {
    category: GEO,
    difficulty: "medium",
    question: "What is the longest river in Africa?",
    correctAnswer: "The Nile",
    incorrectAnswers: ["The Congo", "The Niger", "The Zambezi"],
  },
  {
    category: GEO,
    difficulty: "medium",
    question: "What is the capital of Australia?",
    correctAnswer: "Canberra",
    incorrectAnswers: ["Sydney", "Melbourne", "Perth"],
  },
  {
    category: GEO,
    difficulty: "medium",
    question: "Which country has the most natural lakes?",
    correctAnswer: "Canada",
    incorrectAnswers: ["Russia", "The United States", "Finland"],
  },
  {
    category: GEO,
    difficulty: "hard",
    question: "What is the smallest country in the world by area?",
    correctAnswer: "Vatican City",
    incorrectAnswers: ["Monaco", "San Marino", "Liechtenstein"],
  },
  {
    category: GEO,
    difficulty: "hard",
    question: "What is the capital of Kazakhstan?",
    correctAnswer: "Astana",
    incorrectAnswers: ["Almaty", "Tashkent", "Bishkek"],
  },

  // ---------- Science & Nature ----------
  {
    category: SCIENCE,
    difficulty: "easy",
    question: "Which gas do plants take in from the air to make their food?",
    correctAnswer: "Carbon dioxide",
    incorrectAnswers: ["Oxygen", "Nitrogen", "Helium"],
  },
  {
    category: SCIENCE,
    difficulty: "easy",
    question: "How many legs does a spider have?",
    correctAnswer: "Eight",
    incorrectAnswers: ["Six", "Ten", "Twelve"],
  },
  {
    category: SCIENCE,
    difficulty: "easy",
    question: "Which planet is known as the Red Planet?",
    correctAnswer: "Mars",
    incorrectAnswers: ["Venus", "Jupiter", "Mercury"],
  },
  {
    category: SCIENCE,
    difficulty: "medium",
    question: "What is the chemical symbol for gold?",
    correctAnswer: "Au",
    incorrectAnswers: ["Ag", "Gd", "Go"],
  },
  {
    category: SCIENCE,
    difficulty: "medium",
    question: "What is the hardest natural substance?",
    correctAnswer: "Diamond",
    incorrectAnswers: ["Quartz", "Granite", "Iron"],
  },
  {
    category: SCIENCE,
    difficulty: "medium",
    question: "Which organ in the human body makes insulin?",
    correctAnswer: "The pancreas",
    incorrectAnswers: ["The liver", "The kidneys", "The stomach"],
  },
  {
    category: SCIENCE,
    difficulty: "hard",
    question: "Which gas makes up most of Earth's atmosphere?",
    correctAnswer: "Nitrogen",
    incorrectAnswers: ["Oxygen", "Argon", "Carbon dioxide"],
  },
  {
    category: SCIENCE,
    difficulty: "hard",
    question: "How many bones are in the adult human body?",
    correctAnswer: "206",
    incorrectAnswers: ["186", "212", "230"],
  },

  // ---------- General Knowledge ----------
  {
    category: GENERAL,
    difficulty: "easy",
    question: "How many days are there in a leap year?",
    correctAnswer: "366",
    incorrectAnswers: ["365", "364", "367"],
  },
  {
    category: GENERAL,
    difficulty: "easy",
    question: "Which colour do you get when you mix blue and yellow?",
    correctAnswer: "Green",
    incorrectAnswers: ["Purple", "Orange", "Brown"],
  },
  {
    category: GENERAL,
    difficulty: "easy",
    question: "How many continents are there?",
    correctAnswer: "Seven",
    incorrectAnswers: ["Five", "Six", "Eight"],
  },
  {
    category: GENERAL,
    difficulty: "medium",
    question: "Which language has the most native speakers in the world?",
    correctAnswer: "Mandarin Chinese",
    incorrectAnswers: ["English", "Spanish", "Hindi"],
  },
  {
    category: GENERAL,
    difficulty: "medium",
    question: "Who painted the Mona Lisa?",
    correctAnswer: "Leonardo da Vinci",
    incorrectAnswers: ["Michelangelo", "Raphael", "Vincent van Gogh"],
  },
  {
    category: GENERAL,
    difficulty: "medium",
    question: "What is the currency of Japan?",
    correctAnswer: "The yen",
    incorrectAnswers: ["The won", "The yuan", "The ringgit"],
  },
  {
    category: GENERAL,
    difficulty: "hard",
    question: "In which year did Kuwait become independent?",
    correctAnswer: "1961",
    incorrectAnswers: ["1948", "1956", "1971"],
  },
  {
    category: GENERAL,
    difficulty: "hard",
    question: "How many keys does a standard piano have?",
    correctAnswer: "88",
    incorrectAnswers: ["76", "92", "104"],
  },

  // ---------- Sports ----------
  {
    category: SPORTS,
    difficulty: "easy",
    question: "How many players does a football (soccer) team have on the pitch?",
    correctAnswer: "Eleven",
    incorrectAnswers: ["Nine", "Ten", "Twelve"],
  },
  {
    category: SPORTS,
    difficulty: "easy",
    question: "In which sport would you see a slam dunk?",
    correctAnswer: "Basketball",
    incorrectAnswers: ["Volleyball", "Tennis", "Handball"],
  },
  {
    category: SPORTS,
    difficulty: "medium",
    question: "How often are the Summer Olympic Games held?",
    correctAnswer: "Every four years",
    incorrectAnswers: ["Every two years", "Every three years", "Every five years"],
  },
  {
    category: SPORTS,
    difficulty: "medium",
    question: "Which country won the 2022 FIFA World Cup?",
    correctAnswer: "Argentina",
    incorrectAnswers: ["France", "Brazil", "Croatia"],
  },
  {
    category: SPORTS,
    difficulty: "hard",
    question: "In which year did Kuwait play at the FIFA World Cup finals?",
    correctAnswer: "1982",
    incorrectAnswers: ["1978", "1986", "1990"],
  },
  {
    category: SPORTS,
    difficulty: "hard",
    question: "How long is a marathon?",
    correctAnswer: "42.195 km",
    incorrectAnswers: ["40 km", "41.5 km", "45 km"],
  },
];

/** All your own questions: the ones above plus the ones in moreQuestions.ts. */
export const MY_QUESTIONS: QuestionData[] = [...FIRST_QUESTIONS, ...MORE_QUESTIONS];
