import type { Product } from '@/payload.types';
import { getVariantGroups, isOptionAvailable, type Selection } from '../../../utils/variants';
import { ProductVariantsGroup } from '../product-variants-group/product-variants-group';

type ProductVariantsProps = {
  product: Pick<Product, 'variantTypes' | 'variants'>;
  selection: Selection;
  onChange: (selection: Selection) => void;
};

const ProductVariants = ({ product, selection, onChange }: ProductVariantsProps) => {
  return (
    <div className="grid gap-4">
      {getVariantGroups(product).map(({ type, options }) => (
        <ProductVariantsGroup
          key={type.id}
          name={type.name}
          label={type.label}
          value={selection[type.name]}
          onChange={(value) => onChange({ [type.name]: value })}
          variants={options.map((option) => ({
            value: option.value,
            label: option.label,
            disabled: !isOptionAvailable(product, selection, type.name, option),
          }))}
        />
      ))}
    </div>
  );
};

export { ProductVariants };
