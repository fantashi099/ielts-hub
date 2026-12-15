import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GrammarFinalTestRunner } from '@/components/GrammarFinalTestRunner';
import { BandBadge, Tag } from '@/components/RichText';
import {
  getGrammarFinalTest,
  getGrammarFinalTestIndex,
  getGrammarIndex,
} from '@/lib/content';

export function generateStaticParams() {
  return getGrammarFinalTestIndex().map((test) => ({ slug: test.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const test = getGrammarFinalTest(slug);
  if (!test) return { title: 'Không tìm thấy đề thi' };
  return {
    title: `${test.titleVi} (${test.questions.length} câu)`,
    description: test.description,
  };
}

export default async function GrammarFinalTestDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const test = getGrammarFinalTest(slug);
  if (!test) notFound();

  const index = getGrammarFinalTestIndex();
  const position = index.findIndex((item) => item.slug === slug);
  const prev = position > 0 ? index[position - 1] : null;
  const next = position >= 0 && position < index.length - 1 ? index[position + 1] : null;

  const lessonTitles: Record<string, string> = {};
  for (const lesson of getGrammarIndex()) {
    lessonTitles[lesson.slug] = lesson.titleVi;
  }

  const topicCount = new Set(test.questions.map((q) => q.topic)).size;

  return (
    <article className="space-y-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500 dark:text-ink-400">
        <Link href="/grammar" className="hover:text-brand-700 dark:hover:text-brand-300">
          Ngữ pháp
        </Link>
        <span>/</span>
        <Link href="/grammar/final-tests" className="hover:text-brand-700 dark:hover:text-brand-300">
          Final Tests
        </Link>
        <span>/</span>
        <span className="text-ink-700 dark:text-ink-200">Đề {String(test.number).padStart(2, '0')}</span>
      </nav>

      <header className="animate-fade-up max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge bg-brand-600 text-white dark:bg-brand-500">
            Final Test {String(test.number).padStart(2, '0')} / {String(index.length).padStart(2, '0')}
          </span>
          <span className="badge bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200">
            {test.level}
          </span>
          <BandBadge band={test.bandTarget} />
          <Tag>{test.questions.length} câu</Tag>
          <Tag>{test.timeMinutes} phút</Tag>
          <Tag>{topicCount} chuyên đề</Tag>
        </div>

        <h1 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-ink-900 sm:text-4xl dark:text-white">
          {test.titleVi}
        </h1>
        <p className="mt-1.5 font-display text-lg italic text-ink-500 dark:text-ink-400">
          {test.title}
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-700 dark:text-ink-200">
          {test.description}
        </p>
      </header>

      <GrammarFinalTestRunner
        test={test}
        lessonTitles={lessonTitles}
        nextTest={next ? { slug: next.slug, titleVi: next.titleVi } : null}
      />

      <nav className="flex flex-col gap-3 border-t border-ink-200/70 pt-6 sm:flex-row sm:justify-between dark:border-white/10">
        {prev ? (
          <Link href={`/grammar/final-tests/${prev.slug}`} className="btn-ghost !justify-start">
            ← {prev.titleVi}
          </Link>
        ) : (
          <Link href="/grammar/final-tests" className="btn-ghost !justify-start">
            ← Danh sách 5 đề Final Tests
          </Link>
        )}
        {next ? (
          <Link href={`/grammar/final-tests/${next.slug}`} className="btn-primary !justify-end">
            Đề tiếp: {next.titleVi} →
          </Link>
        ) : (
          <Link href="/grammar/final-tests" className="btn-primary !justify-end">
            Xem tổng kết 5 đề Final Tests →
          </Link>
        )}
      </nav>
    </article>
  );
}
