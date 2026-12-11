import { withColibriPath } from '@kubio/core';
import { ToolbarDropdownMenu } from '@wordpress/components';
import { useCallback, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { useToolbarMenuPlacement } from '../toolbar-popover';
import {
	alignCenter,
	alignJustify,
	alignLeft,
	alignRight,
	justifyBottom,
	justifyCenterVertical,
	justifyTop,
	justifyCenter,
	justifyLeft,
	justifyRight,
} from '@wordpress/icons';

const POPOVER_PROPS = {
	placement: 'bottom-start',
};

const TOGGLE_PROPS = {
	description: __( 'Change the alignment of the element', 'kubio' ),
};

const alignTypes = {
	TEXT: 'text',
	CONTAINER: 'container',
};

const alignDirections = {
	HORIZONTAL: 'horizontal',
	VERTICAL: 'vertical',
};

const textHorizontalControls = [
	{
		icon: alignLeft,
		title: __( 'Align left', 'kubio' ),
		align: 'left',
	},
	{
		icon: alignCenter,
		title: __( 'Align center', 'kubio' ),
		align: 'center',
	},
	{
		icon: alignRight,
		title: __( 'Align right', 'kubio' ),
		align: 'right',
	},
	{
		icon: alignJustify,
		title: __( 'Justify', 'kubio' ),
		align: 'justify',
	},
];

const containerHorizontalControls = [
	{
		align: 'left',
		title: __( 'Align left', 'kubio' ),
		icon: justifyLeft,
	},
	{
		align: 'center',
		title: __( 'Align center', 'kubio' ),
		icon: justifyCenter,
	},
	{
		align: 'right',
		title: __( 'Align right', 'kubio' ),
		icon: justifyRight,
	},
];

const containerVerticalControls = [
	{
		align: 'top',
		title: __( 'Align top', 'kubio' ),
		icon: justifyTop,
	},
	{
		align: 'middle',
		title: __( 'Align middle', 'kubio' ),
		icon: justifyCenterVertical,
	},
	{
		align: 'bottom',
		title: __( 'Align bottom', 'kubio' ),
		icon: justifyBottom,
	},
];
const allAlignControls = {
	text: {
		horizontal: textHorizontalControls,
	},
	container: {
		horizontal: containerHorizontalControls,
		vertical: containerVerticalControls,
	},
};

const valueToFlexValue = ( value ) => {
	switch ( value ) {
		case 'left':
		case 'top':
		case 'flex-start':
		case 'start':
			return 'flex-start';
		case 'center':
		case 'middle':
			return 'center';
		case 'right':
		case 'bottom':
		case 'flex-end':
		case 'end':
			return 'flex-end';
	}

	return value;
};

const ToolbarAlignControl = ( {
	alignType = alignTypes.TEXT,
	alignDirection = alignDirections.HORIZONTAL,
	availablePositions = [ 'left', 'center', 'right' ],
	value,
	onChange = () => {},
	flexValues = false,
} ) => {
	const alignmentControls = useMemo( () => {
		const controls =
			allAlignControls?.[ alignType ]?.[ alignDirection ] || [];
		return controls.filter( ( control ) =>
			availablePositions.includes( control.align )
		);
	}, [ alignDirection, availablePositions, alignType ] );

	// the controls `align` values are left, center, right ..., so the flex values are mapped to the matching control
	// and back
	const alignValue = useMemo( () => {
		if ( ! flexValues ) {
			return value;
		}

		const flexValue = valueToFlexValue( value );
		return alignmentControls.find(
			( control ) => valueToFlexValue( control.align ) === flexValue
		)?.align;
	}, [ flexValues, value, alignmentControls ] );

	const onAlignChange = useCallback(
		( nextAlign ) => {
			onChange(
				flexValues && nextAlign
					? valueToFlexValue( nextAlign )
					: nextAlign
			);
		},
		[ flexValues, onChange ]
	);

	// core AlignmentToolbar shows the text align icon when there is no value; the toggle shows the first icon of these
	// controls instead, so objects and containers keep their own icons
	const activeControl = alignmentControls.find(
		( control ) => control.align === alignValue
	);

	// the toolbar popovers' auto placement ( above the toggle first )
	const menuPlacement = useToolbarMenuPlacement( {
		key: `align-${ alignType }-${ alignDirection }`,
		itemCount: alignmentControls.length,
		popoverProps: POPOVER_PROPS,
		toggleProps: TOGGLE_PROPS,
	} );

	return (
		<ToolbarDropdownMenu
			icon={ activeControl?.icon || alignmentControls[ 0 ]?.icon }
			label={ __( 'Align', 'kubio' ) }
			toggleProps={ menuPlacement.toggleProps }
			popoverProps={ menuPlacement.popoverProps }
			controls={ alignmentControls.map( ( control ) => {
				const isActive = control.align === alignValue;
				return {
					...control,
					isActive,
					role: 'menuitemradio',
					// the active one picked again keeps it ( core clears it: no alignment left, user 2026-12-02 )
					onClick: () => ! isActive && onAlignChange( control.align ),
				};
			} ) }
		/>
	);
};

const TEXT_ALIGN_TOGGLE_PROPS = {
	description: __( 'Change text alignment', 'kubio' ),
};

/**
 * Core's AlignmentToolbar ( same props, same menu ) with the toolbar popovers' placement ( useToolbarMenuPlacement,
 * user 2026-11-16: "same for align" ). Core's is the fork's in the Kubio editor and core's in the default editor, this
 * one is the same in both.
 *
 * @param {Object}   props
 * @param {string}   props.value             The text align.
 * @param {Function} props.onChange          Called with the new align, undefined when the active one is clicked.
 * @param {Object[]} props.alignmentControls { icon, title, align } options.
 * @return {Element} The menu.
 */
const ToolbarTextAlignControl = ( {
	value,
	onChange = () => {},
	alignmentControls = textHorizontalControls,
} ) => {
	const menuPlacement = useToolbarMenuPlacement( {
		key: 'text-align',
		itemCount: alignmentControls.length,
		popoverProps: POPOVER_PROPS,
		toggleProps: TEXT_ALIGN_TOGGLE_PROPS,
	} );
	const activeControl = alignmentControls.find(
		( control ) => control.align === value
	);

	return (
		<ToolbarDropdownMenu
			icon={ activeControl?.icon || alignmentControls[ 0 ]?.icon }
			label={ __( 'Align text', 'kubio' ) }
			toggleProps={ menuPlacement.toggleProps }
			popoverProps={ menuPlacement.popoverProps }
			controls={ alignmentControls.map( ( { align, ...control } ) => {
				const isActive = align === value;
				return {
					...control,
					isActive,
					role: 'menuitemradio',
					onClick: () => onChange( isActive ? undefined : align ),
				};
			} ) }
		/>
	);
};

ToolbarAlignControl.TYPES = alignTypes;
ToolbarAlignControl.DIRECTIONS = alignDirections;

const ToolbarAlignControlWithPath = withColibriPath( ToolbarAlignControl );

ToolbarAlignControlWithPath.TYPES = alignTypes;
ToolbarAlignControlWithPath.DIRECTIONS = alignDirections;

export {
	ToolbarAlignControl,
	ToolbarAlignControlWithPath,
	ToolbarTextAlignControl,
};
