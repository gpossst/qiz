import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Quiz } from "../lib/types";
import QuizComponent from "../components/Quiz";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
} from "@clerk/tanstack-react-start";

export const Route = createFileRoute("/")({
  component: App,
});

function App() {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [url, setUrl] = useState("https://en.wikipedia.org/wiki/The_Matrix");
  const [isLoading, setIsLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const handleGenerateQuiz = async () => {
    setGenerated(true);
    setIsLoading(true);
    const response = await fetch(
      `http://localhost:8080/api/generate?url=${url}`,
      {
        method: "GET",
      }
    );
    const data = await response.json();
    console.log(data);
    setQuiz(data);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      <SignedIn>
        <div className="max-w-4xl mx-auto flex flex-col gap-8 flex-1">
          <div
            className={`flex flex-1 flex-col gap-2 items-center text-center ${
              generated && !isLoading ? "justify-start pt-8" : "justify-center"
            }`}
          >
            <h1 className="text-4xl font-black">Quiz Generator</h1>
            <h2 className="text-lg">
              Use AI to generate a quiz from a Wikipedia article.
            </h2>
            {!generated || isLoading ? (
              <div className="flex gap-2 justify-center">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="input input-primary input-sm w-96"
                  placeholder="https://wikipedia.org"
                />
                <button
                  className={`btn btn-primary btn-sm ${isLoading ? "loading" : ""}`}
                  onClick={handleGenerateQuiz}
                  disabled={isLoading}
                >
                  Generate Quiz
                </button>
              </div>
            ) : null}
          </div>

          {generated && quiz && (
            <div className="mt-8 flex-[2]">
              <QuizComponent quiz={quiz} />
            </div>
          )}
        </div>
      </SignedIn>
      <SignedOut>
        <div className="flex flex-col gap-2 items-center text-center justify-center h-screen">
          <h1 className="text-4xl font-black">Quiz Generator</h1>
          <h2 className="text-lg">
            Use AI to generate a quiz from a Wikipedia article.
          </h2>
          <div className="flex gap-2">
            <SignInButton mode="modal">
              <button className="btn btn-dash btn-secondary">Sign In</button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="btn btn-primary">Sign Up</button>
            </SignUpButton>
          </div>
        </div>
      </SignedOut>
    </div>
  );
}
