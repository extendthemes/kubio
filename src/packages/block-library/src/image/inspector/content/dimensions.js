import {
	GutentagSelectControl,
	InputControl,
	OptionsPopover,
	RangeWithUnitControl,
	SeparatorHorizontalLine,
	ToggleGroupWithPath,
} from '@kubio/controls';
import { UNSET_VALUE } from '@kubio/constants';
import {
	useActiveMedia,
	withComputedData,
	WithDataPathTypes,
} from '@kubio/core';
import { FocalPointPicker } from '@wordpress/components';
import { useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';

/**
 * Image › Dimensions, as WordPress's own Image block has them (its DimensionsTool: aspect ratio, width / height,
 * scale), each on the device being edited: the picture's box — its shape (aspect-ratio: one side set, the other
 * follows it), its width (the file's own, its column's, or a set one), its height (always shown; with a width they make
 * the shape, "Custom") — and what of the picture shows in a box of another shape than its own (object-fit). All on
 * the image element; a width in % is drawn on the picture's frame (the block's dynamic style: a block at 100%, the
 * share under it, the picture filling it), so the picture can fill its column and the frame's decoration stays on it.
 * A shape made with no Scale (a ratio, or a width and a height) gets Cover, as WordPress's DimensionsTool does.
 */

const RATIOS = [
	{ value: 'auto', label: __( 'Original', 'kubio' ) },
	{ value: '1/1', label: __( 'Square - 1:1', 'kubio' ) },
	{ value: '4/3', label: __( 'Standard - 4:3', 'kubio' ) },
	{ value: '3/4', label: __( 'Portrait - 3:4', 'kubio' ) },
	{ value: '3/2', label: __( 'Classic - 3:2', 'kubio' ) },
	{ value: '2/3', label: __( 'Classic portrait - 2:3', 'kubio' ) },
	{ value: '16/9', label: __( 'Wide - 16:9', 'kubio' ) },
	{ value: '9/16', label: __( 'Tall - 9:16', 'kubio' ) },
	{ value: '16/10', label: __( 'Screen - 16:10', 'kubio' ) },
	{ value: 'custom', label: __( 'Custom', 'kubio' ) },
];
const RATIO = /^\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)?$/;

const FITS = [
	{ value: 'cover', label: __( 'Cover', 'kubio' ) },
	{ value: 'contain', label: __( 'Contain', 'kubio' ) },
	{ value: 'fill', label: __( 'Stretch', 'kubio' ) },
];

const onImage = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.IMAGE,
};

// the part of the picture a cropped box keeps (object-position, "x% y%"): FocalPointPicker's 0–1 coordinates and back.
// Only percentages are read; a position in other words (center, top…) shows as the middle until a point is picked
const PERCENT_PAIR = /^\s*(-?\d+(?:\.\d+)?)%\s+(-?\d+(?:\.\d+)?)%\s*$/;
const toFocalPoint = ( position ) => {
	const match = PERCENT_PAIR.exec( String( position ?? '' ) );
	return match
		? { x: Number( match[ 1 ] ) / 100, y: Number( match[ 2 ] ) / 100 }
		: { x: 0.5, y: 0.5 };
};
const toPosition = ( { x, y } ) =>
	`${ Math.round( x * 100 ) }% ${ Math.round( y * 100 ) }%`;
// the devices: a tablet's or a phone's rules come after the desktop's, each in a range of its own (the tablet's
// 768–1023px, the phone's up to 767px), so a phone never takes the tablet's
const MEDIAS = [ 'desktop', 'tablet', 'mobile' ];

// withSeparator: the line above it in the Content tab; the toolbar's Dimensions popover shows it without.
// the focal point is a cog popover on the Scale label's line, in both ( the user, 2026-12-02 )
const Dimensions_ = ( { computed, withSeparator = true } ) => {
	const {
		ratio,
		preset,
		onRatio,
		onCustomRatio,
		rawWidth,
		onWidth,
		rawHeight,
		onHeight,
		sized,
		shaped,
		url,
		crops,
		focalPoint,
		onFocalPoint,
	} = computed;
	// the point being dragged, shown until the saved one comes back: the picker shows its value prop again when the
	// drag ends, and that comes back from the store a moment later, so the dot jumped back to the old point for a frame
	const [ draftPoint, setDraftPoint ] = useState( null );
	useEffect( () => setDraftPoint( null ), [ focalPoint.x, focalPoint.y ] );
	const onFocalPointChange = ( next ) => {
		setDraftPoint( next );
		onFocalPoint( next );
	};
	return (
		<>
			{ withSeparator && <SeparatorHorizontalLine /> }
			<GutentagSelectControl
				label={ __( 'Aspect ratio', 'kubio' ) }
				value={ preset }
				options={ RATIOS }
				onChange={ onRatio }
			/>
			{ /* a ratio of its own, typed; "Custom" from a width and a height has none to type */ }
			{ preset === 'custom' && ! sized && (
				<InputControl
					label={ __( 'Width / height', 'kubio' ) }
					value={ ratio }
					placeholder="5/4"
					onChange={ onCustomRatio }
				/>
			) }
			{ /* both always shown, as WordPress's: empty is auto (the other side times the ratio, or the picture's
			own); together they make the shape (the ratio shows Custom) */ }
			<RangeWithUnitControl
				label={ __( 'Width', 'kubio' ) }
				value={ rawWidth }
				onChange={ onWidth }
				allowReset={ true }
				emptyPlaceholder={ __( 'Auto', 'kubio' ) }
				units={ [ 'px', '%', 'vw' ] }
				min={ { px: 10, '%': 1, vw: 1 } }
				max={ { px: 1920, '%': 100, vw: 100 } }
			/>
			<RangeWithUnitControl
				label={ __( 'Height', 'kubio' ) }
				value={ rawHeight }
				onChange={ onHeight }
				allowReset={ true }
				emptyPlaceholder={ __( 'Auto', 'kubio' ) }
				units={ [ 'px', 'vh' ] }
				min={ { px: 10, vh: 1 } }
				max={ { px: 1500, vh: 100 } }
			/>
			{ shaped && <SeparatorHorizontalLine /> }
			{ /* only while the box has a shape of its own: on the picture's own proportions nothing is cropped. The focal
			point ( which part of the picture the box keeps, per device: a portrait cut to a wide box keeps the faces; the
			Cobalt review: heads cut in Team and About ) is a cog on the Scale label's line ( the user, 2026-12-02 ) */ }
			{ shaped && (
				<ToggleGroupWithPath
					label={ __( 'Scale and position', 'kubio' ) }
					path="object.fit"
					options={ FITS }
					allowReset={ true }
					afterLabel={
						crops && url ? (
							<OptionsPopover
								toggleValue={ true }
								position="bottom right"
								minWidth={ 260 }
							>
								<FocalPointPicker
									className="kubio-image-focal-point"
									__nextHasNoMarginBottom
									label={ __( 'Focal point', 'kubio' ) }
									url={ url }
									value={ draftPoint || focalPoint }
									onDrag={ setDraftPoint }
									onChange={ onFocalPointChange }
								/>
							</OptionsPopover>
						) : null
					}
					{ ...onImage }
				/>
			) }
		</>
	);
};

const useDimensions = ( dataHelper ) => {
	// (each call spelled out: the export's validator reads which paths a block's code writes from the text)
	const options = { styledComponent: ElementsEnum.IMAGE };

	const rawRatio = dataHelper.getStyle( 'aspectRatio', null, options );
	const storedRatio = String(
		( rawRatio && typeof rawRatio === 'object'
			? rawRatio.value
			: rawRatio ) ?? ''
	).trim();
	// a stored "auto" is the picture's own proportions ( Original ): no shape, so no Scale or focal point either
	const ratio = storedRatio === 'auto' ? '' : storedRatio;

	const rawWidth = dataHelper.getStyle( 'width', null, options );
	const hasWidth =
		!! rawWidth &&
		rawWidth.value !== undefined &&
		rawWidth.value !== null &&
		rawWidth.value !== '';
	const rawHeight = dataHelper.getStyle( 'height', null, options );
	const hasHeight =
		!! rawHeight &&
		rawHeight.value !== undefined &&
		rawHeight.value !== null &&
		rawHeight.value !== '';
	// a width and a height: the box's shape is theirs, as WordPress's DimensionsTool has it ("Custom" in its list) —
	// a ratio kept from before has no effect then (CSS's aspect-ratio applies only where one side is auto) and comes
	// back when one of them is cleared. One of them alone keeps the shape: the other follows the ratio, or the
	// picture's own proportions
	const sized = hasWidth && hasHeight;

	let preset = 'auto';
	if ( sized ) {
		preset = 'custom';
	} else if ( ratio ) {
		preset = RATIOS.some( ( option ) => option.value === ratio )
			? ratio
			: 'custom';
	}

	// a box of another shape than the picture's crops it under Cover, and places it under Contain (read here for
	// onRatio; see crops below)
	const fit = dataHelper.getStyle( 'object.fit', null, options );
	// a shape on a picture with no Scale gets Cover, as WordPress's DimensionsTool does: Kubio has no default
	// object-fit, so the picture was stretched to its new shape until Cover was picked
	const coverByDefault = () => {
		if ( ! fit ) {
			dataHelper.setStyle( 'object.fit', 'cover', options );
		}
	};

	const onRatio = ( next ) => {
		if ( next === 'custom' && sized ) {
			// already a shape of its own: the width and the height
			return;
		}
		// a ratio picked where a width and a height make the shape: the height goes, the width stays and the ratio
		// gives the height (WordPress's DimensionsTool)
		if ( sized ) {
			dataHelper.setStyle( 'height', UNSET_VALUE, options );
		}
		if ( next === 'auto' ) {
			dataHelper.setStyle( 'aspectRatio', UNSET_VALUE, options );
			return;
		}
		if ( next === 'custom' ) {
			// a shape none of the presets is, to start from: the current one if there is one
			dataHelper.setStyle(
				'aspectRatio',
				{ value: ratio || '5/4' },
				options
			);
		} else {
			dataHelper.setStyle( 'aspectRatio', { value: next }, options );
		}
		coverByDefault();
	};
	const onCustomRatio = ( next ) => {
		const value = String( next ?? '' )
			.replace( /[:x]/g, '/' )
			.trim();
		if ( RATIO.test( value ) ) {
			dataHelper.setStyle( 'aspectRatio', { value }, options );
		}
	};

	// the width and the height, two fields always shown as WordPress's: empty is auto (the other side times the ratio,
	// or the picture's own size, held to its column). A width of 100% fills the column — no button of its own (the
	// owner, 2 December 2026: "scoate fill, fă width câmp"): the Auto / Fill / Custom buttons said the same as the
	// field, and the slider dragged to 100% jumped to Fill and vanished. A share (% / vw / vh) stops at 100: a unit
	// switched under a value in px kept the number (300px → 300%)
	const isSet = ( next ) =>
		next !== UNSET_VALUE &&
		next?.value !== undefined &&
		next?.value !== null &&
		next?.value !== '';
	const capped = ( next ) =>
		isSet( next ) &&
		[ '%', 'vw', 'vh' ].includes( next.unit ) &&
		Number( next.value ) > 100
			? { ...next, value: 100 }
			: next;
	const onWidth = ( next ) => {
		dataHelper.setStyle( 'width', capped( next ), options );
		// a width beside a height: a shape of their own
		if ( isSet( next ) && hasHeight ) {
			coverByDefault();
		}
	};
	const onHeight = ( next ) => {
		dataHelper.setStyle( 'height', capped( next ), options );
		// a height beside a width: a shape of their own
		if ( isSet( next ) && hasWidth ) {
			coverByDefault();
		}
	};

	// a box of another shape than the picture's crops it under Cover, and places it under Contain: there the point
	// decides what shows (or where the picture sits); Stretch or no shape of its own shows the whole picture — a
	// height or a width alone keeps the picture's proportions
	const shaped = !! ratio || sized;
	const crops = shaped && ( fit === 'cover' || fit === 'contain' );
	// the point is this picture's own (its local style, as Kubio keeps a column's width or an entrance effect): what a
	// photo keeps depends on what it shows, so pictures sharing a style — a team's portraits, linked — each keep theirs
	// (WordPress's Image keeps it per block too, its focalPoint).
	// The picker shows the point the canvas draws on the device being edited: the page's rules come by device,
	// desktop first, then the device's own, and on each the shared style's before this picture's own
	// (#kubio .style-… and #kubio .style-local-…, as specific), so the last value written along that order holds —
	// a point picked here, or
	// the shared style's (the export's object-top), or a device's own shared one over a point picked on desktop. Read
	// where each was written (fromRoot): the merged data gives every device the desktop's value, hiding a device's own.
	// (Read from the shared style alone, the picker went back to it after each click: the point picked was written
	// locally and drawn, but never shown.)
	const activeMedia = useActiveMedia();
	const devices =
		activeMedia !== 'desktop' && MEDIAS.includes( activeMedia )
			? [ 'desktop', activeMedia ]
			: [ 'desktop' ];
	let position = null;
	devices.forEach( ( media ) => {
		[ false, true ].forEach( ( local ) => {
			const value = dataHelper.getStyle( 'object.position', null, {
				...options,
				media,
				local,
				fromRoot: true,
			} );
			if ( value ) {
				position = value;
			}
		} );
	} );
	const focalPoint = toFocalPoint( position );
	const onFocalPoint = ( next ) => {
		dataHelper.setStyle( 'object.position', toPosition( next ), {
			...options,
			local: true,
		} );
	};

	return {
		ratio,
		preset,
		onRatio,
		onCustomRatio,
		rawWidth,
		onWidth,
		rawHeight,
		onHeight,
		sized,
		shaped,
		url: dataHelper.getAttribute( 'url' ),
		crops,
		focalPoint,
		onFocalPoint,
	};
};

const Dimensions = withComputedData( useDimensions )( Dimensions_ );

export { Dimensions };
