import React, { useState, useRef } from "react";
import data from "../data.js";
import "../styles/quiz.css";

export default function Quiz() {
  let [index, setIndex] = useState(0);
  let [questions, setQuestions] = useState(data[index]);
  let [lock, setLock] = useState(false);
  let [score, setScore] = useState(0);
  let [result, setResult] = useState(false);

  let options1 = useRef(null);
  let options2 = useRef(null);
  let options3 = useRef(null);
  let options4 = useRef(null);

  let optionArray = [options1, options2, options3, options4];

  const checkAns = (e, ans) => {
    if (!lock) {
      if (questions.ans === ans) {
        e.target.classList.add("correct");
        setScore(score + 1);
      } else {
        e.target.classList.add("wrong");
        optionArray[questions.ans - 1].current.classList.add("correct");
      }
      setLock(true);
    }
  };

  const next = () => {
    if (lock) {
      if (index === data.length - 1) {
        setResult(true);
        return;
      }
      setIndex(index + 1);
      setQuestions(data[index + 1]);
      setLock(false);
      optionArray.forEach((opt) =>
        opt.current.classList.remove("correct", "wrong")
      );
    }
  };

  const reset = () => {
    setIndex(0);
    setQuestions(data[0]);
    setScore(0);
    setLock(false);
    setResult(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl space-y-6">

        <h1 className="text-3xl font-bold text-center text-indigo-300 tracking-wide">
          Quiz Challenge 🎯
        </h1>

        <hr className="border-indigo-500/40" />

        {!result ? (
          <>
            <h2 className="text-xl font-semibold">
              {index + 1}. {questions.question}
            </h2>

            <ul className="space-y-3 mt-4">
              <li
                ref={options1}
                onClick={(e) => checkAns(e, 1)}
                className="option"
              >
                {questions.options1}
              </li>
              <li
                ref={options2}
                onClick={(e) => checkAns(e, 2)}
                className="option"
              >
                {questions.options2}
              </li>
              <li
                ref={options3}
                onClick={(e) => checkAns(e, 3)}
                className="option"
              >
                {questions.options3}
              </li>
              <li
                ref={options4}
                onClick={(e) => checkAns(e, 4)}
                className="option"
              >
                {questions.options4}
              </li>
            </ul>

            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-indigo-300">
                {index + 1} / {data.length} Questions
              </div>

              <button
                onClick={next}
                className="px-5 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition shadow-lg"
              >
                NEXT →
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold text-center text-green-300">
              🎉 You Scored {score} / {data.length}
            </h2>

            <button
              onClick={reset}
              className="block mx-auto mt-6 px-6 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg"
            >
              Reset Quiz
            </button>
          </>
        )}
      </div>
    </div>
  );
}
