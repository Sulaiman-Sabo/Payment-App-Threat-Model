import React, { useState } from "react";
import { CAPSTONE_DEFENSE_QUESTIONS, CAPSTONE_META } from "../data/threatData";
import { DefenseQuestion } from "../types";
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Award,
  RefreshCw,
  BookOpen,
  UserCheck,
  MessageSquareQuote
} from "lucide-react";

export const DefensePanel: React.FC = () => {
  const [selectedQuestion, setSelectedQuestion] = useState<DefenseQuestion>(CAPSTONE_DEFENSE_QUESTIONS[0]);
  const [userAnswer, setUserAnswer] = useState<string>("");
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectQuestion = (q: DefenseQuestion) => {
    setSelectedQuestion(q);
    setUserAnswer("");
    setEvaluationResult(null);
    setErrorMsg(null);
  };

  const handleLoadSampleAnswer = () => {
    setUserAnswer(selectedQuestion.modelAnswer);
  };

  const handleSubmitAnswer = async () => {
    if (!userAnswer.trim()) return;
    setIsEvaluating(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/gemini/capstone-defense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: selectedQuestion.question,
          userStudentAnswer: userAnswer,
        }),
      });

      const data = await response.json();
      if (data.evaluation) {
        setEvaluationResult(data.evaluation);
      } else {
        setErrorMsg("Failed to receive evaluation from panel. Please retry.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to communicate with AI Defense Panel.");
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#111] border border-slate-800 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Capstone Defense Panel (AI Evaluator)
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Cybersecurity Academic Defense
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Simulate your final year 3MTT Capstone Defense examination. Submit technical answers regarding cryptographic transaction integrity, DREAD quantification, and PCI-DSS compliance to receive real-time scoring and evaluator feedback.
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs bg-[#1a1a1a] px-3 py-1.5 rounded border border-slate-800 font-mono">
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-white font-bold block text-[11px]">{CAPSTONE_META.studentName}</span>
              <span className="text-slate-500 text-[10px]">{CAPSTONE_META.studentId} • {CAPSTONE_META.cohort}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Defense Grid: Question Bank (4 cols) & Answer / Evaluation Workbench (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Question Bank (4 cols) */}
        <div className="lg:col-span-4 space-y-2.5">
          <h3 className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider px-1 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            Defense Question Bank
          </h3>

          <div className="space-y-2">
            {CAPSTONE_DEFENSE_QUESTIONS.map((q) => {
              const isSelected = selectedQuestion.id === q.id;
              return (
                <div
                  key={q.id}
                  id={`defense-q-${q.id}`}
                  onClick={() => handleSelectQuestion(q)}
                  className={`p-3 rounded border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#1a1a1a] border-emerald-500 border-l-2 text-white"
                      : "bg-[#111] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono text-emerald-400 font-bold text-[11px]">[{q.id}]</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#1a1a1a] text-slate-400 font-mono border border-slate-800">
                      {q.category}
                    </span>
                  </div>
                  <h4 className="text-xs font-medium text-white line-clamp-2 leading-relaxed">
                    {q.question}
                  </h4>
                </div>
              );
            })}
          </div>
        </div>

        {/* Answer Workbench & Evaluation Results (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Active Question Details Box */}
          <div className="bg-[#111] border border-slate-800 rounded-lg p-5 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1 font-mono">
                <span className="text-emerald-400 font-bold text-[11px]">Question {selectedQuestion.id} • {selectedQuestion.category}</span>
                <span className="text-[10px] text-slate-500">{selectedQuestion.context}</span>
              </div>
              <h3 className="text-xs font-bold text-white leading-relaxed">
                "{selectedQuestion.question}"
              </h3>
            </div>

            {/* Key Assessment Rubric */}
            <div className="bg-[#1a1a1a] p-3 rounded border border-slate-800 text-xs">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                Panel Evaluation Rubric & Key Criteria:
              </span>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-1 text-slate-300 text-[11px] font-mono">
                {selectedQuestion.keyEvaluationCriteria.map((crit, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{crit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Candidate Answer Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-mono text-xs text-slate-400">
                  Candidate Defense Answer (Abbas Yahaya):
                </label>
                <button
                  onClick={handleLoadSampleAnswer}
                  className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1 font-mono"
                >
                  <MessageSquareQuote className="w-3 h-3" />
                  <span>LOAD_SAMPLE_ANSWER</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Type your technical defense response explaining cryptographic signing, nonces, hardware keystores, or PCI-DSS mitigations..."
                className="w-full bg-[#0a0a0a] border border-slate-800 rounded p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono leading-relaxed"
              />
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
                {errorMsg}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex items-center justify-end">
              <button
                id="btn-submit-defense"
                onClick={handleSubmitAnswer}
                disabled={!userAnswer.trim() || isEvaluating}
                className="px-4 py-2 rounded font-mono font-bold text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center space-x-2 transition-all"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>GRADING_PANEL...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>SUBMIT_TO_PANEL</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Real-time Panel Evaluation Results */}
          {evaluationResult && (
            <div className="bg-[#111] border border-slate-800 rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-800 gap-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Capstone Defense Evaluation
                    </h4>
                    <span className="text-[11px] text-emerald-400 font-mono">
                      Verdict: {evaluationResult.verdict}
                    </span>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <div className="text-lg font-bold text-emerald-400">
                    {evaluationResult.scoreOutOf10} <span className="text-xs text-slate-500 font-normal">/ 10</span>
                  </div>
                  <span className="text-[10px] text-slate-500">Academic Score</span>
                </div>
              </div>

              {/* Feedback */}
              <div className="bg-[#1a1a1a] p-3 rounded border border-slate-800 text-xs text-slate-300 leading-relaxed font-sans">
                <strong className="text-white block mb-1 font-mono text-[11px]">Evaluator Comprehensive Feedback:</strong>
                {evaluationResult.feedback}
              </div>

              {/* Strengths & Missing Nuances Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Strengths */}
                <div className="bg-[#1a1a1a] border border-slate-800 rounded p-3 space-y-1.5">
                  <span className="text-[11px] font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Key Demonstrated Strengths:
                  </span>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {evaluationResult.keyStrengths?.map((str: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px]">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Missing Nuances */}
                <div className="bg-[#1a1a1a] border border-slate-800 rounded p-3 space-y-1.5">
                  <span className="text-[11px] font-mono font-bold text-orange-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Nuances to Strengthen in Oral Defense:
                  </span>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {evaluationResult.missingNuances?.map((mis: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px]">
                        <span className="text-orange-400 font-bold">•</span>
                        <span>{mis}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Follow-up Question */}
              {evaluationResult.followUpQuestion && (
                <div className="bg-[#1a1a1a] border border-slate-800 rounded p-3 text-xs text-slate-300">
                  <strong className="text-emerald-400 block mb-1 flex items-center gap-1 font-mono text-[11px]">
                    <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Panel Follow-Up Oral Defense Question:
                  </strong>
                  "{evaluationResult.followUpQuestion}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
