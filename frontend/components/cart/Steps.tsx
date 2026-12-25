import { Icon } from "@/components/ui/Icon";

const STEPS = ["Корзина", "Заявка", "Готово"];

export function Steps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="mb-6 flex items-center gap-2 text-sm" aria-label="Шаги оформления">
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            {index > 0 ? <span className={`h-px w-6 sm:w-10 ${done || active ? "bg-brand" : "bg-border"}`} /> : null}
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                done ? "bg-success text-white" : active ? "bg-brand text-white" : "bg-surface text-muted ring-1 ring-inset ring-border"
              }`}
            >
              {done ? <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
            </span>
            <span className={active ? "font-semibold text-brand" : "text-muted"}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
