import Link from 'next/link';
import { GrammarBrowser } from '@/components/GrammarBrowser';
import { getGrammarFinalTestIndex, getGrammarIndex } from '@/lib/content';

export const metadata = {
  title: 'Ngữ pháp — 48 chủ điểm & 5 đề Final Tests tổng hợp',
  description:
    'Học ngữ pháp IELTS theo chủ điểm, bám sát English Grammar in Use: bảng so sánh, lỗi thường gặp của người Việt, bài tập chấm ngay và tổ hợp 5 đề Final Tests tổng hợp 200 câu.',
};

export default function GrammarIndexPage() {
  const lessons = getGrammarIndex();
  const finalTests = getGrammarFinalTestIndex();
  const totalTestQuestions = finalTests.reduce((sum, test) => sum + test.questionCount, 0);

  return (
    <div className="space-y-8">
      <header className="max-w-3xl">
        <p className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200">
          Ngữ pháp
        </p>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
          Ngữ pháp để viết đúng — và đúng kiểu học thuật
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-600 dark:text-ink-300">
          48 chủ điểm được sắp theo thứ tự học, bám sát <em>English Grammar in Use</em> (5th ed.).
          Mỗi bài gồm phần giải thích có ví dụ đúng/sai, bảng so sánh, các lỗi người Việt hay mắc, và
          bài tập chấm ngay. Học xong một bài, bạn có thể dùng chính cấu trúc đó trong câu trả lời
          Writing.
        </p>
      </header>

      {finalTests.length > 0 ? (
        <section className="card relative overflow-hidden border-brand-200/80 bg-gradient-to-br from-brand-50/80 via-white to-gold-100/30 p-5 sm:p-6 dark:border-brand-400/25 dark:from-brand-500/10 dark:via-white/[0.03] dark:to-gold-400/[0.05]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge bg-brand-600 text-white dark:bg-brand-500">
                  Final Tests
                </span>
                <span className="badge bg-white/90 text-ink-700 dark:bg-white/10 dark:text-ink-200">
                  {finalTests.length} đề · {totalTestQuestions} câu · Đủ 16 chuyên đề
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-semibold text-ink-900 sm:text-2xl dark:text-white">
                Tổ hợp {finalTests.length} đề Final Tests ngữ pháp tổng hợp
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
                Mỗi đề gồm 40 câu trắc nghiệm và điền từ trộn toàn bộ 16 nhóm ngữ pháp (từ B1 đến
                C1), có đồng hồ bấm giờ gợi ý, ước lượng Band và phân tích điểm mạnh/yếu theo từng
                chuyên đề.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link href="/grammar/final-tests" className="btn-primary !px-5 !py-2.5">
                Mở tổ hợp 5 đề thi →
              </Link>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {finalTests.map((test) => (
              <Link
                key={test.slug}
                href={`/grammar/final-tests/${test.slug}`}
                className="chip !bg-white/85 dark:!bg-white/[0.06]"
              >
                Đề {test.number} · {test.level} (Band {test.bandTarget})
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <GrammarBrowser lessons={lessons} />
    </div>
  );
}
