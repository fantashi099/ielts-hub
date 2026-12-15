'use client';

import Link from 'next/link';
import { useProgress } from '@/components/ProgressProvider';
import { BandBadge, ProgressBar, Tag } from '@/components/RichText';
import type { GrammarFinalTestMeta } from '@/lib/content';

function estimateBand(percent: number): string {
  if (percent >= 92) return '8.0+';
  if (percent >= 82) return '7.5';
  if (percent >= 70) return '7.0';
  if (percent >= 58) return '6.5';
  return '6.0';
}

export function GrammarFinalTestsHub({ tests }: { tests: GrammarFinalTestMeta[] }) {
  const { state, ready } = useProgress();

  const completedEntries = tests
    .map((test) => ({ test, entry: state.finalTests[test.slug] }))
    .filter((item) => Boolean(item.entry));

  const completedCount = ready ? completedEntries.length : 0;
  const totalQuestions = tests.reduce((sum, test) => sum + test.questionCount, 0);
  const averagePercent =
    ready && completedEntries.length > 0
      ? Math.round(
          (completedEntries.reduce(
            (sum, { entry }) => sum + (entry.total ? entry.score / entry.total : 0),
            0,
          ) /
            completedEntries.length) *
            100,
        )
      : null;

  const bestPercent =
    ready && completedEntries.length > 0
      ? Math.max(
          ...completedEntries.map(({ entry }) =>
            entry.total ? Math.round((entry.score / entry.total) * 100) : 0,
          ),
        )
      : null;

  return (
    <div className="space-y-8">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500 dark:text-ink-400">
              Tiến độ tổ hợp Final Tests
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-ink-900 dark:text-white">
              {completedCount === 0
                ? 'Sẵn sàng kiểm tra tổng hợp toàn bộ 48 chủ điểm ngữ pháp'
                : `Đã hoàn thành ${completedCount}/${tests.length} đề Final Test`}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="badge bg-ink-100 text-ink-700 dark:bg-white/10 dark:text-ink-200">
              {totalQuestions} câu hỏi
            </span>
            <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200">
              Phủ đủ 16/16 nhóm ngữ pháp
            </span>
          </div>
        </div>

        <ProgressBar
          percent={tests.length ? Math.round((completedCount / tests.length) * 100) : 0}
          className="mt-4"
        />

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-ink-50/80 px-4 py-3 dark:bg-white/[0.04]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Đề đã làm
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-ink-900 dark:text-white">
              {completedCount}/{tests.length}
            </p>
          </div>
          <div className="rounded-xl bg-ink-50/80 px-4 py-3 dark:bg-white/[0.04]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Điểm trung bình
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-ink-900 dark:text-white">
              {averagePercent === null ? '—' : `${averagePercent}%`}
            </p>
          </div>
          <div className="rounded-xl bg-ink-50/80 px-4 py-3 dark:bg-white/[0.04]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Ước lượng Band cao nhất
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-ink-900 dark:text-white">
              {bestPercent === null ? '—' : `Band ${estimateBand(bestPercent)}`}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        {tests.map((test) => {
          const entry = ready ? state.finalTests[test.slug] : undefined;
          const percent = entry?.total ? Math.round((entry.score / entry.total) * 100) : null;

          return (
            <Link
              key={test.slug}
              href={`/grammar/final-tests/${test.slug}`}
              className="card card-link group block p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge bg-brand-600 text-white dark:bg-brand-500">
                      Đề {String(test.number).padStart(2, '0')}
                    </span>
                    <span className="badge bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200">
                      {test.level}
                    </span>
                    <BandBadge band={test.bandTarget} />
                    <Tag>{test.questionCount} câu</Tag>
                    <Tag>{test.timeMinutes} phút</Tag>
                    <Tag>{test.topicCount} chuyên đề</Tag>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-ink-900 dark:text-white">
                    {test.titleVi}
                  </h3>
                  <p className="mt-0.5 text-sm italic text-ink-500 dark:text-ink-400">
                    {test.title}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
                    {test.description}
                  </p>
                  <p className="mt-2 text-xs text-ink-500 dark:text-ink-400">
                    <span className="font-semibold text-ink-700 dark:text-ink-200">Trọng tâm: </span>
                    {test.focus}
                  </p>
                </div>

                <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                  {entry && percent !== null ? (
                    <div className="text-left sm:text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                          percent >= 80
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : percent >= 65
                              ? 'bg-gold-100 text-gold-700 dark:bg-gold-400/20 dark:text-gold-200'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                        }`}
                      >
                        Cao nhất: {entry.score}/{entry.total} ({percent}%)
                      </span>
                      <p className="mt-1 text-[11px] text-ink-500 dark:text-ink-400">
                        {entry.attempts} lần làm · ~Band {estimateBand(percent)}
                      </p>
                    </div>
                  ) : (
                    <span className="badge bg-ink-100 text-ink-500 dark:bg-white/10 dark:text-ink-400">
                      Chưa làm
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition group-hover:gap-2.5 dark:text-brand-300">
                    {entry ? 'Làm lại đề' : 'Bắt đầu làm đề'} →
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
