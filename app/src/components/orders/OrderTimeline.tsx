import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatDateTime } from "@/lib/format";
import type { StatusHistoryEntry } from "@/types";

export function OrderTimeline({ history }: { history: StatusHistoryEntry[] }) {
  const ordered = [...history].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <ol className="relative space-y-5 border-l-2 border-stone-200 pl-6">
      {ordered.map((entry, idx) => {
        const meta = ORDER_STATUS_META[entry.status];
        return (
          <li key={`${entry.status}-${entry.timestamp}-${idx}`} className="relative">
            <span
              className={`absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white ${
                idx === 0 ? "bg-amber-700 ring-4 ring-amber-100" : "bg-stone-400"
              }`}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-stone-900">
                {meta.label}
              </span>
              <time className="text-xs text-stone-500">
                {formatDateTime(entry.timestamp)}
              </time>
            </div>
            <p className="mt-0.5 text-xs text-stone-500">{meta.description}</p>
            {entry.reason && (
              <p className="mt-1.5 rounded-lg bg-stone-50 px-3 py-1.5 text-xs text-stone-700">
                <span className="font-semibold">Note:</span> {entry.reason}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
