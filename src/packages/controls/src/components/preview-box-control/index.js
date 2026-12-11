import { Button } from '@wordpress/components';
import { moreHorizontal } from '@wordpress/icons';
import {
	useState,
	useRef,
	forwardRef,
	useImperativeHandle,
	useCallback,
	useEffect,
} from '@wordpress/element';
import { KubioPopover } from '../kubio-popover';
import { useUIVersion } from '@kubio/core-hooks';
import classNames from 'classnames';

// only one preview box popover is open at a time ( e.g. the closed and the opened icon pickers of the accordion ):
// opening one closes the previous one
let closeOpenedPreviewBox = null;

function PreviewBoxControl_(
	{
		popoverContent,
		previewContent,
		label,
		popoverPosition: initialPosition = null,
		className,
	},
	ref
) {
	const { uiVersion } = useUIVersion();

	let popoverPosition = initialPosition;

	if ( initialPosition === null ) {
		if ( uiVersion === 2 ) {
			popoverPosition = 'bottom right';
		} else {
			popoverPosition = 'bottom left';
		}
	}

	const [ isOpened, setIsOpened ] = useState( false );
	const openButton = useRef();
	const contentRef = useRef();
	const popupRef = useRef();
	useImperativeHandle( ref, () => ( {
		close: () => {
			popupRef?.current?.close();
		},
	} ) );

	const closeThis = useCallback( () => popupRef?.current?.close(), [] );

	const onOpen = useCallback( () => {
		if ( closeOpenedPreviewBox && closeOpenedPreviewBox !== closeThis ) {
			closeOpenedPreviewBox();
		}
		closeOpenedPreviewBox = closeThis;
		setIsOpened( true );
	}, [ closeThis ] );

	const onClose = useCallback( () => {
		if ( closeOpenedPreviewBox === closeThis ) {
			closeOpenedPreviewBox = null;
		}
		setIsOpened( false );
	}, [ closeThis ] );

	// forget this box if it unmounts while open
	useEffect(
		() => () => {
			if ( closeOpenedPreviewBox === closeThis ) {
				closeOpenedPreviewBox = null;
			}
		},
		[ closeThis ]
	);

	const onPreviewClicked = ( e ) => {
		e.stopPropagation();
		popupRef?.current?.toggle( ! isOpened );
	};

	return (
		<>
			<div
				className={ classNames(
					'kubio-preview-box-control__container',
					className
				) }
			>
				<Button
					ref={ openButton }
					icon={ moreHorizontal }
					className={ classNames(
						[ 'kubio-preview-box-control__button' ],
						{
							opened: isOpened,
						}
					) }
				/>

				{ /* the content sets the width and goes edge to edge ( presets grid, icon picker ) */ }
				<KubioPopover
					ref={ popupRef }
					size="auto"
					className={ 'kubio-preview-box-control__popover' }
					position={ popoverPosition }
					buttonRef={ openButton }
					anchorRef={ openButton }
					onOpen={ onOpen }
					onClose={ onClose }
				>
					{ popoverContent }
				</KubioPopover>

				<div
					ref={ contentRef }
					className="kubio-preview-box-control__content"
					onMouseDown={ onPreviewClicked }
					tabIndex={ 0 }
					onKeyUp={ onPreviewClicked }
					role={ 'button' }
				>
					{ previewContent }
					{ label && (
						<div className={ 'kubio-preview-box-control__label' }>
							{ label }
						</div>
					) }
				</div>
			</div>
		</>
	);
}
const PreviewBoxControl = forwardRef( PreviewBoxControl_ );
export { PreviewBoxControl };
