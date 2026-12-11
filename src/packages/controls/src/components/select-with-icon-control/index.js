import { BaseControl, Button, Tooltip } from '@wordpress/components';
import classnames from 'classnames';
import { isArray } from 'lodash';
const getIcon = ( item ) => {
	const { icon, value } = item;
	if ( icon ) {
		try {
			icon.key = icon.key || `${ value }-icon`;
			if ( isArray( icon.props.children ) ) {
				icon.props.children.forEach(
					( child, index ) =>
						( child.key =
							child.key || `${ value }-icon-child-${ index }` )
				);
			}
		} catch ( e ) {}
	}
	return icon;
};
const ItemComponent = ( { item, onChange, value } ) => {
	return (
		<Tooltip key={ item.value } text={ item.label } placement="top">
			<Button
				className={ classnames( 'h-select-with-icon__item', {
					'h-select-with-icon__item--active': item.value === value,
					'h-select-with-icon__item--dummy': item.isDummy,
				} ) }
				key={ item.value }
				icon={ getIcon( item ) }
				onClick={ () => {
					if ( ! item.isDummy && item.value !== value ) {
						onChange( item.value );
					}
				} }
			/>
		</Tooltip>
	);
};
const SelectWithIconControl = ( props ) => {
	const {
		label = '',
		value,
		options = [],
		onChange,
		// the tiles per row ( 3 by default )
		columns,
		// "previews": smaller tiles drawing what each option does ( the glass, the filters )
		variant,
	} = props;

	return (
		<BaseControl className="kubio-control">
			{ !! label && (
				<BaseControl.VisualLabel>{ label } </BaseControl.VisualLabel>
			) }
			<div
				className={ classnames( 'h-select-with-icon', {
					[ `h-select-with-icon--${ variant }` ]: !! variant,
				} ) }
				style={
					columns
						? { '--kubio-select-with-icon-columns': columns }
						: undefined
				}
			>
				{ options.map( ( item ) => (
					<ItemComponent
						key={ item.value }
						item={ item }
						value={ value }
						onChange={ onChange }
					/>
				) ) }
			</div>
		</BaseControl>
	);
};
export { SelectWithIconControl };
