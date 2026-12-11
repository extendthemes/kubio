import { DropdownMenu, MenuGroup, MenuItem } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { lineDashed, lineDotted, lineSolid } from '@wordpress/icons';
import { Path, SVG } from '@wordpress/primitives';
import { borderStylesOptions } from './utils';

const lineNone = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Path d="M5 11.25h14v1.5H5z" opacity="0.3" />
		<Path d="M6.53 5.47 18.53 17.47l-1.06 1.06L5.47 6.53z" />
	</SVG>
);

const lineDouble = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Path d="M5 9h14v1.5H5zM5 13.5h14V15H5z" />
	</SVG>
);

// the 3d styles are drawn with a dark and a light half, like the browser renders them
const lineGroove = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Path d="M5 10.5h14V12H5z" />
		<Path d="M5 12h14v1.5H5z" opacity="0.35" />
	</SVG>
);

const lineRidge = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Path d="M5 10.5h14V12H5z" opacity="0.35" />
		<Path d="M5 12h14v1.5H5z" />
	</SVG>
);

const boxInset = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Path d="M6 7h12v1.5H7.5V17H6z" />
		<Path d="M18 7v10H6v-1.5h10.5V7z" opacity="0.35" />
	</SVG>
);

const boxOutset = (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
		<Path d="M6 7h12v1.5H7.5V17H6z" opacity="0.35" />
		<Path d="M18 7v10H6v-1.5h10.5V7z" />
	</SVG>
);

const ICONS = {
	none: lineNone,
	hidden: lineNone,
	solid: lineSolid,
	dashed: lineDashed,
	dotted: lineDotted,
	double: lineDouble,
	groove: lineGroove,
	ridge: lineRidge,
	inset: boxInset,
	outset: boxOutset,
};

const getIcon = ( style ) => ICONS[ style ] || lineSolid;

// a compact border style picker: the button shows the style as an icon, the menu lists all the styles
export const BorderStylePicker = ( { value = 'none', onChange } ) => {
	const current = borderStylesOptions.find(
		( option ) => option.value === value
	);

	return (
		<DropdownMenu
			className="kubio-border-style-picker"
			icon={ getIcon( value ) }
			label={ sprintf(
				// translators: %s: the border style ( e.g. Solid )
				__( 'Border style: %s', 'kubio' ),
				current?.label || value
			) }
			popoverProps={ { placement: 'bottom-start' } }
		>
			{ ( { onClose } ) => (
				<MenuGroup>
					{ borderStylesOptions.map( ( option ) => (
						<MenuItem
							key={ option.value }
							icon={ getIcon( option.value ) }
							iconPosition="left"
							isSelected={ option.value === value }
							role="menuitemradio"
							onClick={ () => {
								onChange( option.value );
								onClose();
							} }
						>
							{ option.label }
						</MenuItem>
					) ) }
				</MenuGroup>
			) }
		</DropdownMenu>
	);
};
