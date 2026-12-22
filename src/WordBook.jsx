import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Bookmark, CheckCircle2 } from "lucide-react";
import { glossary } from "./data.js";
import { glossaryExamples } from "./venture.js";
import { wordCategories, wordQuestion } from "./interactive.js";
import { useStore } from "./store.jsx";
import { Card, PageTitle, Progress, Empty } from "./ui.jsx";

export default function WordBook() {
  const { state, dispatch } = useStore();
  const saved = state.wordbook?.saved || [],
    known = state.wordbook?.known || [];
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("All"),
    [filter, setFilter] = useState("all"),
    [mode, setMode] = useState("browse");
  const [index, setIndex] = useState(0),
    [flipped, setFlipped] = useState(false),
    [answer, setAnswer] = useState(null),
    [score, setScore] = useState({ correct: 0, total: 0 });
  const filtered = glossary.filter(
    (x) =>
      (category === "All" || wordCategories[category].includes(x.term)) &&
      (filter === "all" ||
        (filter === "saved" && saved.includes(x.term)) ||
        (filter === "new" && !known.includes(x.term))) &&
      `${x.term} ${x.meaning} ${x.example} ${glossaryExamples[x.term]}`
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const current = filtered[index % Math.max(1, filtered.length)];
  const question = current ? wordQuestion(current.term, index) : null;
  const resetStudy = () => {
    setIndex(0);
    setFlipped(false);
    setAnswer(null);
    setScore({ correct: 0, total: 0 });
  };
  const toggle = (list, term) => {
    dispatch({ type: "WORD_TOGGLE", list, term });
    if (
      (filter === "saved" && list === "saved") ||
      (filter === "new" && list === "known")
    ) {
      setIndex(0);
      setFlipped(false);
      setAnswer(null);
    }
  };
  const next = (direction) => {
    setIndex(index + direction);
    setFlipped(false);
    setAnswer(null);
  };
  const setStudy = (mode) => {
    setMode(mode);
    resetStudy();
  };
  const clear = () => {
    setQuery("");
    setCategory("All");
    setFilter("all");
    resetStudy();
  };
  const related = (term) =>
    wordCategories.Money.includes(term)
      ? "/labs/pricing"
      : wordCategories.Customers.includes(term)
        ? "/labs/persona"
        : term === "Pitch"
          ? "/roleplay/investor"
          : "/labs/canvas";
  return (
    <>
      <PageTitle eyebrow="WORD BOOK" title="Business words, made simple 📖">
        Explore examples, save useful words, then practise with flashcards or a
        quick quiz.
      </PageTitle>
      <Card className="wordbook-controls">
        <div className="split">
          <div>
            <h3>
              {known.length}/{glossary.length} words understood
            </h3>
            <p className="muted">
              Your saved words and understood marks stay on this device with
              your progress.
            </p>
          </div>
          <span className="badge">{saved.length} saved</span>
        </div>
        <Progress
          value={(known.length / glossary.length) * 100}
          label="Words marked understood"
        />
        <div className="interactive-toolbar" aria-label="Word Book mode">
          {[
            ["browse", "Explore words"],
            ["cards", "Flashcards"],
            ["quiz", "Quick quiz"],
          ].map(([key, label]) => (
            <button
              key={key}
              className={`button ${mode === key ? "primary" : "ghost"}`}
              aria-pressed={mode === key}
              onClick={() => setStudy(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="search-box">
          <Search size={19} />
          <input
            aria-label="Search words and examples"
            value={query}
            placeholder="Search a word, meaning, or example…"
            onChange={(e) => {
              setQuery(e.target.value);
              resetStudy();
            }}
          />
          {query && (
            <button
              className="text-link"
              onClick={() => {
                setQuery("");
                resetStudy();
              }}
            >
              Clear
            </button>
          )}
          <small>{filtered.length} words</small>
        </div>
        <nav className="word-filters" aria-label="Word categories">
          {["All", ...Object.keys(wordCategories)].map((name) => (
            <button
              key={name}
              aria-pressed={category === name}
              onClick={() => {
                setCategory(name);
                resetStudy();
              }}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="word-filters" aria-label="Word list filter">
          {[
            ["all", "All words"],
            ["saved", "Saved words"],
            ["new", "Still learning"],
          ].map(([key, label]) => (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key);
                resetStudy();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </Card>
      {!filtered.length ? (
        <Empty icon="📖" title="No words in this view">
          <span>Try a different search, category, or saved-word filter.</span>
          <button className="button secondary" onClick={clear}>
            Show all words
          </button>
        </Empty>
      ) : mode === "browse" ? (
        <div className="curriculum-grid interactive-word-grid">
          {filtered.map((x) => (
            <Card key={x.term}>
              <div className="split">
                <h3>{x.term}</h3>
                <button
                  className="word-icon-button"
                  aria-label={`${saved.includes(x.term) ? "Unsave" : "Save"} ${x.term}`}
                  aria-pressed={saved.includes(x.term)}
                  onClick={() => toggle("saved", x.term)}
                >
                  <Bookmark
                    size={18}
                    fill={saved.includes(x.term) ? "currentColor" : "none"}
                  />
                </button>
              </div>
              <p>{x.meaning}</p>
              <div className="example">
                <strong>Everyday example</strong>
                <p>{x.example}</p>
                <strong>Another example</strong>
                <p>{glossaryExamples[x.term]}</p>
              </div>
              <div className="split word-card-actions">
                <button
                  className="button ghost"
                  aria-pressed={known.includes(x.term)}
                  onClick={() => toggle("known", x.term)}
                >
                  <CheckCircle2 size={16} />
                  {known.includes(x.term) ? "Understood" : "Mark understood"}
                </button>
                <Link className="text-link" to={related(x.term)}>
                  Try it in practice →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : mode === "cards" ? (
        <Card className="flashcard-panel">
          <div className="split">
            <span className="eyebrow">
              CARD {(index % filtered.length) + 1} OF {filtered.length}
            </span>
            <button
              className="button ghost"
              aria-pressed={saved.includes(current.term)}
              onClick={() => toggle("saved", current.term)}
            >
              {saved.includes(current.term) ? "★ Saved" : "☆ Save word"}
            </button>
          </div>
          <button
            className={`flashcard-face${flipped ? " is-revealed" : ""}`}
            aria-label={`${current.term}: ${flipped ? "hide" : "reveal"} meaning`}
            aria-expanded={flipped}
            onClick={() => setFlipped(!flipped)}
          >
            <strong>{current.term}</strong>
            {flipped ? (
              <>
                <span>{current.meaning}</span>
                <small>{current.example}</small>
              </>
            ) : (
              <span>Think of the meaning, then tap to reveal.</span>
            )}
          </button>
          {flipped && (
            <div className="example">
              <strong>Another example</strong>
              <p>{glossaryExamples[current.term]}</p>
            </div>
          )}
          <div className="interactive-toolbar">
            <button
              className="button ghost"
              disabled={index === 0}
              onClick={() => next(-1)}
            >
              ← Previous
            </button>
            <button
              className="button secondary"
              aria-pressed={known.includes(current.term)}
              onClick={() => toggle("known", current.term)}
            >
              {known.includes(current.term)
                ? "✓ Understood"
                : "Mark understood"}
            </button>
            <button className="button primary" onClick={() => next(1)}>
              Next card →
            </button>
          </div>
        </Card>
      ) : (
        <Card className="word-quiz">
          <div className="split">
            <span className="eyebrow">
              QUICK CHECK · {(index % filtered.length) + 1} OF {filtered.length}
            </span>
            <span className="badge">
              {score.correct}/{score.total} correct this session
            </span>
          </div>
          <h3>What does “{current.term}” mean?</h3>
          <div className="choice-list">
            {question.options.map((option, i) => (
              <button
                key={option.term}
                className={`choice${answer != null && option.term === current.term ? " answer-correct" : ""}${answer === i && option.term !== current.term ? " answer-incorrect" : ""}`}
                disabled={answer != null}
                aria-pressed={answer === i}
                onClick={() => {
                  setAnswer(i);
                  setScore({
                    correct:
                      score.correct + (option.term === current.term ? 1 : 0),
                    total: score.total + 1,
                  });
                }}
              >
                <span className="choice-letter">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{option.meaning}</span>
                {answer != null && option.term === current.term && (
                  <strong className="answer-label">✓ Correct</strong>
                )}
              </button>
            ))}
          </div>
          {answer != null && (
            <div
              className={`feedback ${question.options[answer].term === current.term ? "good" : "learn"}`}
              role="status"
            >
              <strong>
                {question.options[answer].term === current.term
                  ? "Exactly!"
                  : "Keep learning."}
              </strong>
              <p>
                {current.term}: {current.meaning}
              </p>
              <p>Example: {current.example}</p>
            </div>
          )}
          <div className="interactive-toolbar">
            <button
              className="button primary"
              disabled={answer == null}
              onClick={() => next(1)}
            >
              Next question →
            </button>
            <button className="button ghost" onClick={resetStudy}>
              Restart quiz
            </button>
          </div>
        </Card>
      )}
    </>
  );
}
