'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '@/components/ProgressProvider';
import { LevelBadge, RichText, Tag } from '@/components/RichText';
import { TOPIC_LABEL } from '@/lib/labels';
import type { GrammarFinalTest, GrammarFinalTestQuestion } from '@/lib/types';

const CONTRACTIONS: readonly [RegExp, string][] = [
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bwon't\b/g, 'will not'],
  [/\bshan't\b/g, 'shall not'],
  [
    /\b(do|does|did|is|are|was|were|have|has|had|would|could|should|must|might|need|ought)n't\b/g,
    '$1 not',
  ],
  [/(^|\s)'m\b/g, '$1am'],
  [/(^|\s)'re\b/g, '$1are'],
  [/(^|\s)'ve\b/g, '$1have'],
  [/(^|\s)'ll\b/g, '$1will'],
  [/(^|\s)'s\b/g, '$1is'],
];

const normalise = (value: string) => {
  let text = value
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?,;:]+$/, '');
  for (const [pattern, replacement] of CONTRACTIONS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+/g, ' ').trim();
};

function isQuestionCorrect(question: GrammarFinalTestQuestion, given: string): boolean {
  if (question.type === 'mcq') {
    return given !== '' && Number(given) === question.answerIndex;
  }
  const accepted = (question.answers ?? []).map(normalise);
  return accepted.includes(normalise(given));
}

function shuffleIndices(length: number): number[] {
  const indices = Array.from({ length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function estimateBand(percent: number): { band: string; note: string } {
  if (percent >= 92) {
    return {
      band: '8.0+',
      note: 'Kiểm soát ngữ pháp xuất sắc — cấu trúc phức tạp và độ chính xác đều đạt chuẩn Band 8.0.',
    };
  }
  if (percent >= 82) {
    return {
      band: '7.5',
      note: 'Rất vững vàng. Xử lý nốt vài câu sai bên dưới là bạn chạm ngưỡng 8.0 Grammatical Accuracy.',
    };
  }
  if (percent >= 70) {
    return {
      band: '7.0',
      note: 'Nền tảng tốt ở mức Band 7.0. Xem kỹ bảng phân tích chủ điểm để vá các mảng hay mất điểm.',
    };
  }
  if (percent >= 58) {
    return {
      band: '6.5',
      note: 'Đạt mức khá nhưng còn rải rác lỗi cấu trúc. Hãy bấm vào link bài học ở các câu sai để ôn lại rồi làm lại đề.',
    };
  }
  return {
    band: '6.0',
    note: 'Cần củng cố lại các chuyên đề nền tảng. Ưu tiên ôn 3–4 nhóm ngữ pháp có tỷ lệ sai cao nhất trong bảng phân tích.',
  };
}

type FilterMode = 'all' | 'unanswered' | 'wrong' | 'right';

export function GrammarFinalTestRunner({
  test,
  lessonTitles,
  nextTest,
}: {
  test: GrammarFinalTest;
  lessonTitles: Record<string, string>;
  nextTest: { slug: string; titleVi: string } | null;
}) {
  const { recordFinalTest, state, ready } = useProgress();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [confirmEarly, setConfirmEarly] = useState(false);
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [optionOrders, setOptionOrders] = useState<Record<string, number[]>>({});
  const [filter, setFilter] = useState<FilterMode>('all');

  // Optional countdown timer (non-blocking)
  const initialSeconds = test.timeMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerUsed, setTimerUsed] = useState(false);

  const summaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!timerRunning || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, submitted]);

  const previous = ready ? state.finalTests[test.slug] : undefined;
  const total = test.questions.length;

  const answeredCount = useMemo(
    () =>
      test.questions.filter((q) => {
        const value = answers[q.id];
        return value !== undefined && value.trim() !== '';
      }).length,
    [answers, test.questions],
  );

  const results = useMemo(() => {
    const map: Record<string, boolean> = {};
    if (!submitted) return map;
    for (const q of test.questions) {
      map[q.id] = isQuestionCorrect(q, answers[q.id] ?? '');
    }
    return map;
  }, [answers, submitted, test.questions]);

  const score = useMemo(() => Object.values(results).filter(Boolean).length, [results]);
  const percent = total ? Math.round((score / total) * 100) : 0;

  const topicBreakdown = useMemo(() => {
    if (!submitted) return [];
    const grouped = new Map<string, { topic: string; correct: number; total: number }>();
    for (const q of test.questions) {
      const entry = grouped.get(q.topic) ?? { topic: q.topic, correct: 0, total: 0 };
      entry.total += 1;
      if (results[q.id]) entry.correct += 1;
      grouped.set(q.topic, entry);
    }
    return Array.from(grouped.values()).sort(
      (a, b) => a.correct / a.total - b.correct / b.total,
    );
  }, [results, submitted, test.questions]);

  const visibleQuestions = useMemo(
    () =>
      test.questions
        .map((q, index) => ({ q, index }))
        .filter(({ q }) => {
          if (filter === 'all') return true;
          if (filter === 'unanswered') return !(answers[q.id] ?? '').trim();
          if (filter === 'wrong') return submitted && !results[q.id];
          if (filter === 'right') return submitted && Boolean(results[q.id]);
          return true;
        }),
    [answers, filter, results, submitted, test.questions],
  );

  const setAnswer = (id: string, value: string) => {
    if (submitted) return;
    setConfirmEarly(false);
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (force = false) => {
    if (!force && answeredCount < total) {
      setConfirmEarly(true);
      return;
    }
    let correct = 0;
    for (const q of test.questions) {
      if (isQuestionCorrect(q, answers[q.id] ?? '')) correct += 1;
    }
    setSubmitted(true);
    setConfirmEarly(false);
    setTimerRunning(false);
    setFilter('all');
    recordFinalTest(test.slug, correct, total);
    window.setTimeout(() => {
      summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const retryWrong = () => {
    const wrongIds = test.questions.filter((q) => !results[q.id]).map((q) => q.id);
    setAnswers((prev) => {
      const next = { ...prev };
      for (const id of wrongIds) delete next[id];
      return next;
    });
    setSubmitted(false);
    setConfirmEarly(false);
    setFilter('unanswered');
  };

  const resetAll = () => {
    const nextOrders: Record<string, number[]> = {};
    for (const q of test.questions) {
      if (q.type === 'mcq' && q.options?.length) {
        nextOrders[q.id] = shuffleIndices(q.options.length);
      }
    }
    setOptionOrders(nextOrders);
    setAnswers({});
    setSubmitted(false);
    setConfirmEarly(false);
    setShowHint({});
    setFilter('all');
    setSecondsLeft(initialSeconds);
    setTimerRunning(false);
    setTimerUsed(false);
  };

  const toggleTimer = () => {
    setTimerUsed(true);
    setTimerRunning((prev) => !prev);
  };

  const bandEstimate = estimateBand(percent);
  const elapsedSeconds = initialSeconds - secondsLeft;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_276px]">
      <div className="min-w-0 space-y-6">
        {/* ------------------------------------------------ top control bar */}
        <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Đồng hồ gợi ý
            </span>
            <span
              className={`rounded-full px-3 py-1 font-mono text-sm font-bold ${
                secondsLeft === 0
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200'
                  : secondsLeft <= 300 && timerRunning
                    ? 'bg-gold-100 text-gold-700 dark:bg-gold-400/20 dark:text-gold-200'
                    : 'bg-ink-100 text-ink-800 dark:bg-white/10 dark:text-white'
              }`}
            >
              {formatClock(secondsLeft)}
            </span>
            {!submitted ? (
              <button
                type="button"
                onClick={toggleTimer}
                className="btn-soft !px-3 !py-1.5 text-xs"
              >
                {timerRunning ? 'Tạm dừng' : timerUsed ? 'Tiếp tục bấm giờ' : 'Bắt đầu bấm giờ'}
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {previous ? (
              <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                Cao nhất: {previous.score}/{previous.total}
              </span>
            ) : null}
            <span className="text-xs font-medium text-ink-500 dark:text-ink-400">
              {answeredCount}/{total} đã trả lời
            </span>
          </div>
        </div>

        {secondsLeft === 0 && !submitted ? (
          <div className="rounded-2xl border border-gold-400/50 bg-gold-100/70 px-4 py-3 text-sm text-ink-800 dark:border-gold-400/30 dark:bg-gold-400/10 dark:text-gold-100">
            Đã hết {test.timeMinutes} phút gợi ý. Bạn vẫn có thể kiểm tra nốt câu còn lại rồi bấm{' '}
            <strong>Nộp bài &amp; chấm điểm</strong>.
          </div>
        ) : null}

        {/* -------------------------------------------- post-submit summary */}
        {submitted ? (
          <section
            ref={summaryRef}
            className="card scroll-mt-24 space-y-6 border-brand-300/80 p-6 dark:border-brand-400/35"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600 dark:text-brand-300">
                  Kết quả bài làm
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-ink-900 dark:text-white">
                  {score}/{total} câu đúng ({percent}%) · Ước lượng Band {bandEstimate.band}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600 dark:text-ink-300">
                  {bandEstimate.note}
                </p>
              </div>
              {timerUsed ? (
                <span className="badge bg-ink-100 text-ink-700 dark:bg-white/10 dark:text-ink-200">
                  Thời gian làm: {formatClock(elapsedSeconds)}
                </span>
              ) : null}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500 dark:text-ink-400">
                Phân tích theo 16 nhóm ngữ pháp (xếp từ mảng cần ôn trước)
              </h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {topicBreakdown.map((item) => {
                  const pct = Math.round((item.correct / item.total) * 100);
                  const tone =
                    pct >= 80
                      ? 'bg-emerald-500'
                      : pct >= 50
                        ? 'bg-gold-500'
                        : 'bg-rose-500';
                  return (
                    <div
                      key={item.topic}
                      className="rounded-xl border border-ink-200/70 bg-ink-50/60 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-ink-800 dark:text-ink-100">
                          {TOPIC_LABEL[item.topic] ?? item.topic}
                        </span>
                        <span className="font-mono font-semibold text-ink-600 dark:text-ink-300">
                          {item.correct}/{item.total}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink-200/70 dark:bg-white/10">
                        <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {score < total ? (
                <button type="button" onClick={retryWrong} className="btn-primary">
                  Làm lại {total - score} câu sai
                </button>
              ) : null}
              <button type="button" onClick={resetAll} className="btn-soft">
                Làm lại toàn bộ (trộn đáp án)
              </button>
              {nextTest ? (
                <Link href={`/grammar/final-tests/${nextTest.slug}`} className="btn-ghost">
                  Sang {nextTest.titleVi.split('—')[0].trim()} →
                </Link>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* ---------------------------------------------------- filter tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`chip ${filter === 'all' ? 'chip-active' : ''}`}
          >
            Tất cả ({total})
          </button>
          {!submitted ? (
            <button
              type="button"
              onClick={() => setFilter('unanswered')}
              className={`chip ${filter === 'unanswered' ? 'chip-active' : ''}`}
            >
              Chưa trả lời ({total - answeredCount})
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setFilter('wrong')}
                className={`chip ${filter === 'wrong' ? 'chip-active' : ''}`}
              >
                Câu sai ({total - score})
              </button>
              <button
                type="button"
                onClick={() => setFilter('right')}
                className={`chip ${filter === 'right' ? 'chip-active' : ''}`}
              >
                Câu đúng ({score})
              </button>
            </>
          )}
        </div>

        {/* --------------------------------------------------- question list */}
        {visibleQuestions.length === 0 ? (
          <div className="card p-8 text-center text-sm text-ink-500 dark:text-ink-400">
            Không có câu nào trong bộ lọc này.{' '}
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="font-semibold text-brand-700 underline dark:text-brand-300"
            >
              Hiện lại tất cả 40 câu
            </button>
          </div>
        ) : (
          <ol className="space-y-3.5">
            {visibleQuestions.map(({ q, index }) => {
              const given = answers[q.id] ?? '';
              const ok = results[q.id];
              const lessonTitle = lessonTitles[q.lessonSlug];

              return (
                <li
                  key={q.id}
                  id={`cau-${index + 1}`}
                  className={`card scroll-mt-24 p-5 transition ${
                    submitted
                      ? ok
                        ? 'border-emerald-300/80 dark:border-emerald-400/35'
                        : 'border-rose-300/80 dark:border-rose-400/35'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                        submitted
                          ? ok
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                          : given.trim()
                            ? 'bg-brand-600 text-white dark:bg-brand-500'
                            : 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-200'
                      }`}
                    >
                      {index + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-1.5">
                        <Tag>{TOPIC_LABEL[q.topic] ?? q.topic}</Tag>
                        <LevelBadge level={q.level} />
                        <span className="text-[11px] font-medium text-ink-400">
                          {q.type === 'mcq' ? 'Trắc nghiệm' : 'Điền từ'}
                        </span>
                      </div>

                      <p className="text-[15px] leading-relaxed text-ink-800 dark:text-ink-100">
                        <RichText text={q.question} />
                      </p>

                      {q.type === 'mcq' ? (
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {(
                            optionOrders[q.id] ??
                            (q.options ?? []).map((_, idx) => idx)
                          ).map((origIndex, displayIndex) => {
                            const option = (q.options ?? [])[origIndex];
                            const selected = given === String(origIndex);
                            const isRight = q.answerIndex === origIndex;

                            let tone =
                              'border-ink-200 bg-white hover:border-brand-300 dark:border-white/15 dark:bg-white/[0.03]';
                            if (submitted && isRight) {
                              tone =
                                'border-emerald-400 bg-emerald-50 dark:border-emerald-400/50 dark:bg-emerald-500/10';
                            } else if (submitted && selected && !isRight) {
                              tone =
                                'border-rose-400 bg-rose-50 dark:border-rose-400/50 dark:bg-rose-500/10';
                            } else if (selected) {
                              tone =
                                'border-brand-500 bg-brand-50 dark:border-brand-400/60 dark:bg-brand-500/10';
                            }

                            return (
                              <button
                                key={option}
                                type="button"
                                disabled={submitted}
                                onClick={() => setAnswer(q.id, String(origIndex))}
                                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${tone} disabled:cursor-default`}
                              >
                                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-current text-[10px] font-bold opacity-70">
                                  {String.fromCharCode(65 + displayIndex)}
                                </span>
                                <span className="text-ink-800 dark:text-ink-100">{option}</span>
                                {submitted && isRight ? (
                                  <CheckIcon className="ml-auto text-emerald-600 dark:text-emerald-400" />
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="mt-3">
                          <input
                            value={given}
                            onChange={(event) => setAnswer(q.id, event.target.value)}
                            readOnly={submitted}
                            placeholder="Điền từ hoặc cụm từ còn thiếu…"
                            spellCheck={false}
                            autoComplete="off"
                            aria-label={`Câu ${index + 1}`}
                            className={`w-full max-w-md rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                              submitted
                                ? ok
                                  ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-400/50 dark:bg-emerald-500/10 dark:text-emerald-100'
                                  : 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-400/50 dark:bg-rose-500/10 dark:text-rose-100'
                                : 'border-ink-200 bg-white text-ink-800 focus:border-brand-400 dark:border-white/15 dark:bg-white/[0.05] dark:text-white'
                            }`}
                          />
                        </div>
                      )}

                      {!submitted && q.hint ? (
                        <div className="mt-2.5">
                          {showHint[q.id] ? (
                            <p className="text-xs leading-relaxed text-ink-500 dark:text-ink-400">
                              <span className="font-semibold text-gold-600 dark:text-gold-300">
                                Gợi ý:{' '}
                              </span>
                              <RichText text={q.hint} />
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setShowHint((prev) => ({ ...prev, [q.id]: true }))}
                              className="text-xs font-semibold text-ink-500 underline decoration-dotted underline-offset-2 hover:text-brand-700 dark:text-ink-400 dark:hover:text-brand-300"
                            >
                              Xem gợi ý
                            </button>
                          )}
                        </div>
                      ) : null}

                      {submitted ? (
                        <div
                          className={`mt-3 rounded-xl px-3.5 py-3 text-sm ${
                            ok
                              ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100'
                              : 'bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-100'
                          }`}
                        >
                          <p className="font-semibold">
                            {ok ? 'Chính xác.' : 'Chưa đúng.'}
                            {!ok ? (
                              <span className="ml-1 font-normal">
                                Đáp án:{' '}
                                <strong>
                                  {q.type === 'mcq'
                                    ? (q.options ?? [])[q.answerIndex ?? 0]
                                    : (q.answers ?? []).join(' / ')}
                                </strong>
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-1 leading-relaxed opacity-90">
                            <RichText text={q.explanation} />
                          </p>
                          <p className="mt-2 text-xs">
                            <Link
                              href={`/grammar/${q.lessonSlug}`}
                              className="font-semibold underline underline-offset-2 opacity-90 hover:opacity-100"
                            >
                              Ôn lại chủ điểm: {lessonTitle ?? q.lessonSlug} →
                            </Link>
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {/* -------------------------------------------- sticky submit bar */}
        <div className="sticky bottom-4 z-10">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-ink-200/80 bg-white/95 p-4 shadow-lift backdrop-blur dark:border-white/10 dark:bg-ink-900/95">
            {!submitted ? (
              confirmEarly ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleSubmit(true)}
                    className="btn-primary"
                  >
                    Xác nhận nộp ngay ({answeredCount}/{total})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmEarly(false);
                      setFilter('unanswered');
                    }}
                    className="btn-soft"
                  >
                    Xem {total - answeredCount} câu chưa làm
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleSubmit(false)}
                    disabled={answeredCount === 0}
                    className="btn-primary"
                  >
                    Nộp bài &amp; chấm điểm
                  </button>
                  <span className="text-sm text-ink-500 dark:text-ink-400">
                    {answeredCount < total
                      ? `Đã trả lời ${answeredCount}/${total} câu.`
                      : `Đã hoàn thành đủ ${total}/${total} câu — sẵn sàng chấm điểm!`}
                  </span>
                </>
              )
            ) : (
              <>
                <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  {score}/{total} · {percent}% · ~Band {bandEstimate.band}
                </span>
                {score < total ? (
                  <button type="button" onClick={retryWrong} className="btn-soft">
                    Làm lại câu sai
                  </button>
                ) : null}
                <button type="button" onClick={resetAll} className="btn-ghost">
                  Làm lại toàn bộ
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ----------------------------------------------- question navigator */}
      <aside className="no-print hidden lg:block">
        <div className="sticky top-24 space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500 dark:text-ink-400">
                Bảng câu hỏi
              </p>
              <span className="font-mono text-xs text-ink-500 dark:text-ink-400">
                {answeredCount}/{total}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {test.questions.map((q, index) => {
                const isAnswered = Boolean((answers[q.id] ?? '').trim());
                const ok = results[q.id];
                let style =
                  'border-ink-200 bg-white text-ink-600 hover:border-brand-300 dark:border-white/10 dark:bg-white/[0.03] dark:text-ink-300';
                if (submitted) {
                  style = ok
                    ? 'border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'border-rose-300 bg-rose-100 text-rose-800 dark:border-rose-400/40 dark:bg-rose-500/20 dark:text-rose-200';
                } else if (isAnswered) {
                  style =
                    'border-brand-500 bg-brand-600 text-white dark:border-brand-400 dark:bg-brand-500';
                }

                return (
                  <a
                    key={q.id}
                    href={`#cau-${index + 1}`}
                    onClick={() => {
                      if (filter !== 'all') setFilter('all');
                    }}
                    className={`grid h-8 place-items-center rounded-lg border font-mono text-xs font-semibold transition ${style}`}
                  >
                    {index + 1}
                  </a>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-500 dark:text-ink-400">
              {!submitted ? (
                <>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-brand-600" /> Đã trả lời
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm border border-ink-300 bg-white dark:bg-white/10" />{' '}
                    Chưa làm
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Đúng ({score})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Sai ({total - score})
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="card p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500 dark:text-ink-400">
              Mẹo làm bài
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-600 dark:text-ink-300">
              <li>• Đọc mốc thời gian trước khi chọn thì.</li>
              <li>• Với câu điền từ, dạng viết tắt (như <code>can&apos;t</code>) được chấp nhận tự động.</li>
              <li>• Nộp xong, ưu tiên ôn 3 chuyên đề sai nhiều nhất.</li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}

function CheckIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}
