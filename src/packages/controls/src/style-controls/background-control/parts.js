import { MediaUpload } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { forwardRef, useRef } from '@wordpress/element';
import { Icon, pencil } from '@wordpress/icons';
import { useUIVersion } from '@kubio/core-hooks';
import classnames from 'classnames';
import { isFunction } from 'lodash';
import { InlineLabeledControl } from '../../components';
import { KubioPopover } from '../../components/kubio-popover';

// The pieces of the background panel at most three levels deep: the panel's rows ( level 0 ) open popups ( level 1 ),
// a popup's pickers are the last level; lists and sections inside a popup fold in place ( FoldSection ).

const EditMark = () => (
	<span className="kubio-background-thumbnail__edit" aria-hidden="true">
		<Icon icon={ pencil } size={ 16 } />
	</span>
);

/**
 * A row's thumbnail ( 52×32 ): what the row holds ( an image, a gradient, a video's frame ), a pencil on hover, one
 * click for the row's main action.
 *
 * @param {Object}                    props
 * @param {string}                    props.label    what a click does, for screen readers and the tooltip
 * @param {Object}                    props.style    the swatch ( a background image or gradient )
 * @param {import('react').ReactNode} props.children drawn under the pencil ( a video's frame, a play mark )
 */
const Thumbnail = forwardRef(
	( { label, style, className, children, ...props }, ref ) => (
		<Button
			ref={ ref }
			className={ classnames( 'kubio-background-thumbnail', className ) }
			style={ style }
			label={ label }
			showTooltip
			{ ...props }
		>
			{ children }
			<EditMark />
		</Button>
	)
);

/**
 * A thumbnail that opens the media library: the image or video type's row, a video's poster, a slide.
 *
 * @param {Object}   props
 * @param {string}   props.type      image or video
 * @param {string}   props.url       the current media
 * @param {Function} props.onSelect  ( media ) => void
 * @param {string}   props.label     what a click does
 * @param {string}   props.className extra classes
 */
const MediaThumbnail = ( {
	type = 'image',
	url,
	onSelect,
	label,
	className,
} ) => (
	<MediaUpload
		allowedTypes={ [ type ] }
		onSelect={ onSelect }
		render={ ( { open } ) => (
			<Thumbnail
				label={ label }
				onClick={ open }
				className={ classnames(
					'kubio-background-thumbnail--media',
					{ 'is-empty': ! url },
					className
				) }
				style={
					type === 'image' && url
						? { backgroundImage: `url("${ url }")` }
						: undefined
				}
			>
				{ type === 'video' && url && (
					<video
						className="kubio-background-thumbnail__video"
						src={ url }
						preload="metadata"
						muted
						aria-hidden="true"
					/>
				) }
			</Thumbnail>
		) }
	/>
);

/**
 * A stack of up to three swatches ( the layers, the slides ), offset on x; one pencil over the whole stack on hover.
 *
 * @param {Object}   props
 * @param {Object[]} props.swatches the swatches, the first on top: a style, or { style, content, className } for one that
 *                                  draws an element ( a pattern layer's icon, as the Layers list shows it )
 * @param {string}   props.label    what a click does
 */
const ThumbnailStack = forwardRef(
	( { swatches = [], label, className, ...props }, ref ) => {
		const shown = swatches.slice( 0, 3 );
		return (
			<Button
				ref={ ref }
				className={ classnames(
					'kubio-background-stack',
					`kubio-background-stack--${ shown.length }`,
					className
				) }
				label={ label }
				showTooltip
				{ ...props }
			>
				{ /* the last drawn first: the first swatch on top, at the left */ }
				{ shown
					.map( ( swatch, index ) => {
						const {
							style,
							content,
							className: swatchClass,
						} = swatch?.content !== undefined
							? swatch
							: { style: swatch };
						return (
							<span
								key={ index }
								className={ classnames(
									'kubio-background-stack__swatch',
									swatchClass
								) }
								style={ {
									...style,
									'--kubio-stack-index': index,
								} }
							>
								{ content }
							</span>
						);
					} )
					.reverse() }
				<EditMark />
			</Button>
		);
	}
);

// the popups open under their row: below and to the right in the soft look, as the cogs' ( PopoverOptionsButton )
const useRowPopupPosition = ( position ) => {
	const { uiVersion } = useUIVersion();
	if ( position ) {
		return position;
	}
	return uiVersion === 2 ? 'bottom right' : 'bottom left';
};

/**
 * A row of the panel ( or of a popup ) whose buttons open one popup: every button in `triggers` opens and closes it
 * ( the layers' stack and its cog, a gradient's thumbnail ).
 *
 * @param {Object}                             props
 * @param {string}                             props.label        the row's label
 * @param {import('react').ReactNode}          props.before       in the row before the triggers, not opening the popup
 * @param {import('react').ReactNode}          props.triggers     the buttons that open the popup
 * @param {import('react').ReactNode|Function} props.children     the popup's content, or ( close ) => content
 * @param {number}                             props.width        the popup's width
 * @param {string}                             props.position     the popup's position ( KubioPopover )
 * @param {string}                             props.className    the row's extra classes
 * @param {string}                             props.popoverClass the popup's extra classes
 * @param {Function}                           props.onOpen       when the popup opens
 * @param {Function}                           props.onClose      when the popup closes
 */
const RowPopover = ( {
	label,
	before,
	triggers,
	children,
	width = 300,
	position,
	className,
	popoverClass,
	onOpen,
	onClose,
} ) => {
	const triggersRef = useRef();
	const popupRef = useRef();
	const popupPosition = useRowPopupPosition( position );
	const close = () => popupRef.current?.close();
	return (
		<InlineLabeledControl
			className={ classnames(
				'kubio-popover-options-button',
				'kubio-background-row',
				className
			) }
			label={ label }
		>
			<div className="kubio-popover-options-button__options-wrapper">
				{ before }
				<div
					ref={ triggersRef }
					className="kubio-background-row__triggers"
				>
					{ triggers }
				</div>
				<KubioPopover
					ref={ popupRef }
					buttonRef={ triggersRef }
					anchorRef={ triggersRef }
					position={ popupPosition }
					width={ width }
					className={ classnames(
						'kubio-options-popover',
						'kubio-background-popup',
						popoverClass
					) }
					onOpen={ onOpen }
					onClose={ onClose }
					resize={ false }
					// in a popup ( a toolbar popover ): beside it, not over it ( 62554 )
					besideParent
				>
					<div className="kubio-options-popover-components-wrapper">
						{ isFunction( children )
							? children( close )
							: children }
					</div>
				</KubioPopover>
			</div>
		</InlineLabeledControl>
	);
};

/**
 * A thumbnail that opens a popup of its own: a gradient's thumbnail and its presets.
 *
 * @param {Object}                             props
 * @param {string}                             props.label        what a click does
 * @param {Object}                             props.style        the swatch
 * @param {import('react').ReactNode|Function} props.children     the popup's content, or ( close ) => content
 * @param {number|string}                      props.width        the popup's width ( none: its content's )
 * @param {string}                             props.position     the popup's position ( KubioPopover )
 * @param {string}                             props.popoverClass the popup's extra classes
 */
const ThumbnailPopover = ( {
	label,
	style,
	children,
	width,
	position,
	popoverClass,
} ) => {
	const thumbnailRef = useRef();
	const popupRef = useRef();
	const popupPosition = useRowPopupPosition( position );
	const close = () => popupRef.current?.close();
	return (
		<>
			<Thumbnail ref={ thumbnailRef } label={ label } style={ style } />
			<KubioPopover
				ref={ popupRef }
				buttonRef={ thumbnailRef }
				anchorRef={ thumbnailRef }
				position={ popupPosition }
				size={ width ? undefined : 'auto' }
				width={ width }
				className={ classnames(
					'kubio-background-popup',
					popoverClass
				) }
				resize={ false }
				besideParent
			>
				{ isFunction( children ) ? children( close ) : children }
			</KubioPopover>
		</>
	);
};

// a media url's file name ( the slides' rows, the image collage's images ): its last part, decoded, without a query
const fileNameOf = ( url ) => {
	const name = String( url || '' )
		.split( /[?#]/ )[ 0 ]
		.split( '/' )
		.pop();
	try {
		return decodeURIComponent( name );
	} catch ( e ) {
		return name;
	}
};

export {
	fileNameOf,
	MediaThumbnail,
	RowPopover,
	Thumbnail,
	ThumbnailPopover,
	ThumbnailStack,
};
