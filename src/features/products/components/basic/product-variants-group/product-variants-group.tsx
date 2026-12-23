import { optional } from '@/utils/optional';
import { cn } from '@/utils/tailwind';

type ProductVariantsGroupProps = {
  label: string;
  name: string;
  id?: string;
  value?: string;
  onChange: (value: string) => void;
  variants: {
    value: string;
    label: string;
    disabled?: boolean;
  }[];
};

const ProductVariantsGroup = (props: ProductVariantsGroupProps) => {
  return (
    <fieldset id={props.id} className="grid gap-2">
      <legend className="mb-2">{props.label}</legend>
      <div className="flex gap-2 flex-wrap">
        {props.variants.map((variant) => (
          <label
            key={variant.value}
            className={cn(
              'px-2 py-0.5 cursor-pointer',
              'border border-foreground',
              'has-[:disabled]:border-foreground/50  has-[:disabled]:text-foreground/50 has-[:disabled]:cursor-not-allowed',
              'tw-has-focus:tw-cms-outline',
              'has-[:checked]:bg-foreground has-[:checked]:text-background',
              'hover:border-foreground/90 hover:has-[:checked]:bg-foreground/90',
            )}
          >
            <input
              type="radio"
              id={optional(props.id, (id) => `${id}__${variant.value}`)}
              value={variant.value}
              name={props.name}
              disabled={variant.disabled}
              className="sr-only"
              checked={variant.value === props.value}
              onChange={(e) => props.onChange(e.target.value)}
            />
            <span>{variant.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export { ProductVariantsGroup };
