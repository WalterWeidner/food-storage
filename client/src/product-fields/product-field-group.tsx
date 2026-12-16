import type { Product } from '@/google-sheets/api/lookup-product-by-upc';
import {
	Field,
	FieldDescription,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { QuantityInput } from '@/components/ui/quantity-input';

type ProductFieldsProps = Product & {};

export function ProductFields({ brand, name, upc }: ProductFieldsProps) {
	return (
		<FieldSet>
			<FieldLegend>Create Product</FieldLegend>
			<FieldDescription>Add a new product.</FieldDescription>
			<FieldGroup>
				<Field>
					<FieldLabel htmlFor='brand'>Brand</FieldLabel>
					<Input
						defaultValue={brand}
						id='brand'
						name='brand'
						placeholder='Nestle'
					/>
				</Field>
				<Field>
					<FieldLabel htmlFor='name'>Name</FieldLabel>
					<Input
						defaultValue={name}
						id='name'
						name='name'
						placeholder='Crunch'
					/>
				</Field>
				<Field>
					<FieldLabel htmlFor='upc'>UPC</FieldLabel>
					<Input
						defaultValue={upc}
						id='upc'
						name='upc'
						placeholder='010220101201'
					/>
				</Field>
				<Field orientation='horizontal'>
					<QuantityInput defaultValue={1} id='quantity' name='quantity' />
					<FieldLabel htmlFor='quantity'>Quantity</FieldLabel>
				</Field>
			</FieldGroup>
		</FieldSet>
	);
}
