import Link from 'next/link';
import { GrammarFinalTestsHub } from '@/components/GrammarFinalTestsHub';
import { getGrammarFinalTestIndex } from '@/lib/content';

export const metadata = {
  title: '5 Đề Final Tests Ngữ pháp — Tổng hợp 16 chuyên đề IELTS',
  description:
    'Tổ hợp 5 đề kiểm tra tổng hợp ngữ pháp IELTS (200 câu hỏi trắc nghiệm & điền từ), phủ trọn 16 nhóm ngữ pháp và 48 chủ điểm từ B1 đến C1, có chấm điểm, ước lượng Band và phân tích lỗi sai.',
};

export default function GrammarFinalTestsPage() {
  const tests = getGrammarFinalTestIndex();

  return (
    <div className="space-y-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500 dark:text-ink-400">
        <Link href="/grammar" className="hover:text-brand-700 dark:hover:text-brand-300">
          Ngữ pháp
        </Link>
        <span>/</span>
        <span className="text-ink-700 dark:text-ink-200">Final Tests</span>
      </nav>

      <header className="max-w-3xl">
        <p className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
          Tổ hợp 5 đề Final Tests ngữ pháp
        </p>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
          Kiểm tra tổng hợp toàn bộ ngữ pháp IELTS
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-600 dark:text-ink-300">
          5 đề thi thử độc lập (40 câu/đề, tổng 200 câu không trùng lặp) trộn ngẫu nhiên toàn bộ 16
          nhóm ngữ pháp và 48 chủ điểm từ B1 đến C1. Nộp bài xong, hệ thống chấm điểm tức thì, ước
          lượng Band ngữ pháp và chỉ ra chính xác các bài lý thuyết cần ôn lại.
        </p>
      </header>

      <GrammarFinalTestsHub tests={tests} />

      <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-200/70 pt-6 dark:border-white/10">
        <Link href="/grammar" className="btn-ghost">
          ← Quay lại 48 chủ điểm ngữ pháp
        </Link>
        <Link href="/writing" className="btn-soft">
          Áp dụng ngữ pháp vào Writing →
        </Link>
      </nav>
    </div>
  );
}
