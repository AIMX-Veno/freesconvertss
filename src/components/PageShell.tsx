import type { ReactNode } from "react";

export function PageShell({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="bg-[#f6f7fb] px-4 py-12">
      <article className="mx-auto max-w-[860px] rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-12">
        <h1 className="m-0 text-3xl font-semibold text-[#1f2d4a]">{title}</h1>
        {intro && <p className="mt-3 text-[17px] leading-relaxed text-slate-600">{intro}</p>}
        <div className="prose-page">{children}</div>
      </article>
    </div>
  );
}
