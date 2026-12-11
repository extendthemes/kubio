import { ToolbarLinkBasicControl } from '@kubio/controls';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { TextToolbarItem } from '../common/text-toolbar-item';
import { isEqual } from 'lodash';

const formatName = 'kubio/link';

const computeValue = ( { dataHelper, inlineValue, isInline } ) => {
	const blockLevelLink = dataHelper.getAttribute( 'link', {
		value: '',
		typeOpenLink: 'sameWindow',
		noFollow: false,
	} );
	let currentValue = {
		value: '',
		typeOpenLink: 'sameWindow',
		noFollow: false,
	};

	if ( isInline ) {
		const { href, rel, target } = inlineValue;
		const typeOpenLink = target === '_blank' ? 'newWindow' : 'sameWindow';

		currentValue = {
			value: href,
			typeOpenLink,
			noFollow: rel === 'nofollow',
		};
	} else {
		currentValue = { ...blockLevelLink };
	}

	return {
		value: currentValue,
		hasBlockLevelLink: ( blockLevelLink.value || '' ).trim().length > 0,
	};
};

const Edit = ( {
	isInline: isInlineProp,
	inlineValue,
	updateInline,
	removeInline,
	dataHelper,
	displayForInlineOnly = false,
	selection,
} ) => {
	const selectionRef = useRef( selection );

	const isInline = useMemo( () => {
		// normally isInlineProp is false when the selection covers the entire content
		// but if displayForInlineOnly is true, we want to show the toolbar item even if isInlineProp is false
		// in this case we consider it's inline if it covers the entire content
		if ( displayForInlineOnly ) {
			if ( ! isInlineProp && selection.isEntireContentSelected ) {
				return true;
			}
		}

		return isInlineProp;
	}, [
		displayForInlineOnly,
		isInlineProp,
		selection.isEntireContentSelected,
	] );

	const { value, hasBlockLevelLink } = useMemo(
		() =>
			computeValue( {
				dataHelper,
				inlineValue,
				isInline,
			} ),
		[ dataHelper, inlineValue, isInline ]
	);

	// update localValue if selection changed
	useEffect( () => {
		if ( isEqual( selectionRef.current, selection ) ) {
			return;
		}

		setLocalValue( value );
		selectionRef.current = selection;
	}, [ selection, value ] );

	const [ localValue, setLocalValue ] = useState( value );

	const onChange = useCallback(
		( nextValue ) => {
			if ( isInline ) {
				const { value: href } = nextValue;
				if ( ! href ) {
					removeInline();
				} else {
					const nextAttributes = {
						href,
					};

					const newWindow = nextValue.typeOpenLink === 'newWindow';
					if ( newWindow ) {
						nextAttributes.target = '_blank';
					}

					// keep the link's other rel values ( e.g. "noreferrer noopener" of a link that opens in a new
					// window ); nofollow comes from the control
					const rel = ( inlineValue?.rel || '' )
						.split( /\s+/ )
						.filter(
							( token ) =>
								token &&
								token !== 'nofollow' &&
								( newWindow ||
									! [ 'noopener', 'noreferrer' ].includes(
										token
									) )
						);
					if ( nextValue.noFollow ) {
						rel.push( 'nofollow' );
					}
					if ( rel.length ) {
						nextAttributes.rel = rel.join( ' ' );
					}

					updateInline( nextAttributes );
				}
			} else {
				dataHelper.setAttribute( 'link', nextValue );
			}
		},
		[ isInline, removeInline, updateInline, dataHelper, inlineValue ]
	);

	const onLinkChanged = useCallback(
		( nextValue ) => {
			setLocalValue( nextValue );
			if ( isInline ) {
				onChange( nextValue );
			}
		},
		[ isInline, onChange ]
	);

	// closing the popover applies only a change: an untouched link ( e.g. one saved before the Kubio link format )
	// stays as it is
	const onClose = useCallback( () => {
		if ( isEqual( localValue, value ) ) {
			return;
		}
		onChange( localValue );
	}, [ onChange, localValue, value ] );

	if ( displayForInlineOnly && ! isInline ) {
		return null;
	}

	if ( isInline && hasBlockLevelLink ) {
		return null;
	}

	// a caret outside a link ( the format bar shows for a caret in other formatted text ): no text to link
	if ( isInline && ! selection.selectionLength && ! inlineValue?.href ) {
		return null;
	}

	return (
		<TextToolbarItem>
			<ToolbarLinkBasicControl
				value={ localValue }
				onChange={ onLinkChanged }
				withLightbox={ ! isInline }
				onClose={ onClose }
			/>
		</TextToolbarItem>
	);
};

const linkFormat = {
	title: __( 'Link', 'kubio' ),
	name: formatName,
	attributes: [ 'href', 'rel', 'target' ],
	tagName: 'a',
	className: 'kubio-format-link',
	edit: Edit,
};

export default linkFormat;

export const linkFormatInlineOnly = {
	...linkFormat,
	name: `${ formatName }-inline-only`,
	className: 'kubio-format-link-inline-only',
	edit: ( { ...props } ) => (
		<Edit { ...props } displayForInlineOnly={ true } />
	),
};
