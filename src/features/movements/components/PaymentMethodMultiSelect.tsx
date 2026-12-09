import {
  getPaymentMethods,
  type PaymentMethod,
  type PaymentMethodKind,
} from '@/features/payment-methods';
import { getIcon, getSelectionChipClasses } from '@/shared/utils';

interface PaymentMethodMultiSelectProps {
  selectedPaymentMethodIds: string[];
  onToggle: (paymentMethodId: string) => void;
  disabled?: boolean;
}

const ICON_BY_KIND: Record<PaymentMethodKind, string> = {
  cash: 'Money',
  debit: 'Bank',
  credit: 'CreditCard',
};

function PaymentMethodChip({
  method,
  isSelected,
  onToggle,
  disabled = false,
}: {
  method: PaymentMethod;
  isSelected: boolean;
  onToggle: (id: string) => void;
  disabled?: boolean;
}) {
  const Icon = getIcon(ICON_BY_KIND[method.kind]);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isSelected}
      disabled={disabled}
      onClick={() => onToggle(method.id)}
      className={getSelectionChipClasses('financial', isSelected)}
    >
      <Icon size={18} weight="regular" />
      <span>{method.name}</span>
    </button>
  );
}

export function PaymentMethodMultiSelect({
  selectedPaymentMethodIds,
  onToggle,
  disabled = false,
}: PaymentMethodMultiSelectProps) {
  const paymentMethods = getPaymentMethods();

  return (
    <div className="flex flex-wrap gap-2">
      {paymentMethods.map((method) => (
        <PaymentMethodChip
          key={method.id}
          method={method}
          isSelected={selectedPaymentMethodIds.includes(method.id)}
          onToggle={onToggle}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
