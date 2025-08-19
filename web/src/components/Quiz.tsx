import { useEffect, useMemo, useState } from "react";
import { Quiz } from "../lib/types";
import { CheckIcon, XIcon } from "lucide-react";

export default function QuizComponent({ quiz }: { quiz: Quiz }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionText, setSelectedOptionText] = useState<string | null>(
    null
  );
  const [answers, setAnswers] = useState<string[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [progressValue, setProgressValue] = useState(0);

  useEffect(() => {
    setCurrentQuestionIndex(0);
    setSelectedOptionText(null);
    setAnswers([]);
    setIsFinished(false);
    setProgressValue(0);
  }, [quiz]);

  // Animate progress bar smoothly
  useEffect(() => {
    const targetValue = currentQuestionIndex + (selectedOptionText ? 1 : 0);
    setProgressValue(targetValue);
  }, [currentQuestionIndex, selectedOptionText]);

  const totalQuestions = quiz.questions.length;
  const currentQuestion = useMemo(
    () => quiz.questions[currentQuestionIndex],
    [quiz.questions, currentQuestionIndex]
  );

  const numCorrect = useMemo(() => {
    return answers.reduce((count, answerText, idx) => {
      const question = quiz.questions[idx];
      const chosen = question.options.find((o) => o.text === answerText);
      return count + (chosen?.isCorrect ? 1 : 0);
    }, 0);
  }, [answers, quiz.questions]);

  const handleSelectOption = (optionText: string) => {
    if (!optionText) return;
    setSelectedOptionText(optionText);
    const nextAnswers = [...answers];
    nextAnswers[currentQuestionIndex] = optionText;
    setAnswers(nextAnswers);

    if (currentQuestionIndex + 1 < totalQuestions) {
      setTimeout(() => {
        setCurrentQuestionIndex((i) => i + 1);
        setSelectedOptionText(nextAnswers[currentQuestionIndex + 1] ?? null);
      }, 2000);
    } else {
      setTimeout(() => {
        setIsFinished(true);
      }, 2000);
    }
  };

  if (isFinished) {
    return (
      <div className="flex flex-col gap-4 p-4 border border-gray-200 rounded-md">
        <div className="stat">
          <div className="stat-figure text-primary">
            {numCorrect / totalQuestions > 0.75 ? (
              <CheckIcon className="h-8 w-8 text-success" />
            ) : (
              <XIcon className="h-8 w-8 text-primary" />
            )}
          </div>
          <div className="stat-title">Quiz complete</div>
          <div
            className={`stat-value text-primary ${
              numCorrect / totalQuestions > 0.75
                ? "text-success"
                : "text-primary"
            }`}
          >
            {Math.round((numCorrect / totalQuestions) * 100)}
            {""}
            <span className="text-sm">%</span>
            <div className="stat-desc">
              {numCorrect} / {totalQuestions}
            </div>
          </div>
          <button
            className="btn btn-sm btn-primary w-fit mt-2"
            onClick={() => {
              setCurrentQuestionIndex(0);
              setSelectedOptionText(null);
              setAnswers([]);
              setIsFinished(false);
            }}
          >
            Restart Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="text-sm opacity-80">
          Question {currentQuestionIndex + 1} / {totalQuestions}
        </div>
        <div className="relative w-56 h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="absolute top-0 left-0 h-full bg-primary transition-all duration-500 ease-out rounded-full"
            style={{
              width: `${(progressValue / totalQuestions) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 p-4 border border-gray-200 rounded-md">
        <h3 className="text-lg font-bold">{currentQuestion.question}</h3>
        <div className="grid grid-cols-2 gap-2">
          {currentQuestion.options.map((option, idx) => {
            const inputId = `option-${currentQuestionIndex}-${idx}`;
            return (
              <button
                key={inputId}
                className={`btn btn-sm transition-colors duration-300 ${
                  selectedOptionText === option.text
                    ? option.isCorrect
                      ? "btn-success"
                      : "btn-error"
                    : ""
                }`}
                onClick={() => {
                  if (selectedOptionText) return;
                  handleSelectOption(option.text);
                }}
              >
                {option.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
