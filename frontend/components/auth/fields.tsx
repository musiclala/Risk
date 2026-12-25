import { Icon } from "@/components/ui/Icon";
import { button, field } from "@/components/ui/styles";

export const fieldClass = field;

export const primaryButtonClass = `${button.primary} w-full`;

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-2 flex items-start gap-2 rounded-xl bg-danger-50 px-3 py-2.5 text-sm text-danger" role="alert">
      <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}
