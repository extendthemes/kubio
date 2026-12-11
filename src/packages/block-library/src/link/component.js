import { CanvasIcon, LinkConfig } from '@kubio/controls';
import {
	useBlockElementProps,
	withColibriDataAutoSave,
	withStyledElements,
} from '@kubio/core';
import { defaultRichTextFormats } from '@kubio/format-library';
import { RichText } from '@wordpress/block-editor';
import { compose } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useCallback, useEffect, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { useBindOverlayDimensions } from '../common/hooks/use-bind-overlay-dimensions';
import { properties } from './config';
import { ElementsEnum } from './elements';
const { getLinkAttributes } = LinkConfig;

const placeholderText = __( 'Start writing', 'kubio' );
// the RichText's identifier: the toolbar's Add text puts the caret there
export const TEXT_IDENTIFIER = 'content';

const eventPreventDefault = ( event ) => {
	event.preventDefault();
};

const Component = ( {
	computed,
	dataHelper,
	StyledElements,
	isSelected,
	setAttributes,
	clientId,
} ) => {
	const { showBeforeIcon, showAfterIcon, text } = computed;
	// a button or link that is only its icon ( a round arrow button ) shows no "Start writing" next to the icon: the
	// page draws no words there ( an empty text is hidden ), and the placeholder widened the circle into a pill in the
	// editor ( Adi's 455af1a9b, the Cobalt review ). Words can still be typed in it
	// while its text is focused ( a click in it, or the toolbar's Add text ) it shows the placeholder, so the caret has
	// a place to stand
	const isTextFocused = useSelect(
		( select ) => {
			const start = select( 'core/block-editor' ).getSelectionStart();
			return (
				start?.clientId === clientId &&
				start?.attributeKey === TEXT_IDENTIFIER
			);
		},
		[ clientId ]
	);
	const iconOnly =
		! text && ( showBeforeIcon || showAfterIcon ) && ! isTextFocused;

	useUpdateSiteLeadsData( {
		dataHelper,
	} );
	const textEditProps = useBlockElementProps( ElementsEnum.TEXT ); // removed block props as it messes up with toolbar position

	const onChange = useCallback(
		( newValue ) => {
			setAttributes( { text: newValue } );
		},
		[ setAttributes ]
	);

	const overlayBindRef = useRef();
	const ref = useRef();

	useBindOverlayDimensions( {
		clientId,
		containerRef: ref,
		bindToRef: overlayBindRef,
		offset: isSelected ? 2 : 0,
	} );

	return (
		<>
			<StyledElements.Outer
				ref={ ref }
				// no icon margins: they are for the space next to the words ( link/style.scss )
				className={ iconOnly ? 'kubio-icon-only' : undefined }
			>
				<StyledElements.Link
					onClick={ eventPreventDefault }
					ref={ overlayBindRef }
				>
					<StyledElements.Icon
						tag={ CanvasIcon }
						shouldRender={ showBeforeIcon }
					/>
					<RichText
						identifier={ TEXT_IDENTIFIER }
						value={ text }
						onChange={ onChange }
						allowedFormats={ defaultRichTextFormats }
						placeholder={ iconOnly ? '' : placeholderText }
						{ ...textEditProps }
					/>
					<StyledElements.Icon
						tag={ CanvasIcon }
						shouldRender={ showAfterIcon }
					/>
				</StyledElements.Link>
			</StyledElements.Outer>
		</>
	);
};

const mapPropsToElements = ( { computed } = {} ) => {
	return {
		[ ElementsEnum.ICON ]: {
			name: computed?.icon?.name,
		},
	};
};

const useComputed = ( dataHelper ) => {
	return useMemo( () => {
		const link = dataHelper.getAttribute( 'link' );
		const linkAttributes = getLinkAttributes( link );

		const icon = dataHelper.getAttribute( 'icon' );
		const iconEnabled = dataHelper.getProp( 'showIcon' );
		const iconPosition = dataHelper.getProp( 'iconPosition' );
		const iconPositionValues = properties.iconPosition.values;
		const showBeforeIcon =
			iconEnabled && iconPosition === iconPositionValues.BEFORE;
		const showAfterIcon =
			iconEnabled && iconPosition === iconPositionValues.AFTER;

		return {
			link,
			icon,
			showBeforeIcon,
			showAfterIcon,
			text: dataHelper.getAttribute( 'text' ),
			linkAttributes,
		};
	}, [ dataHelper ] );
};

const LinkCompose = compose(
	withColibriDataAutoSave( useComputed ),
	withStyledElements( mapPropsToElements )
);

const useUpdateSiteLeadsData = ( { dataHelper } ) => {
	const onMoveSiteLeadsDataToNewProperty = () => {
		const bubbleChatData = dataHelper.getAttribute(
			'recommendation.bubbleChat'
		);
		const siteLeadsData = dataHelper.getAttribute(
			'recommendation.siteleads',
			{}
		);
		if (
			! _.isEmpty( bubbleChatData ) &&
			_.isObject( bubbleChatData ) &&
			_.isObject( siteLeadsData )
		) {
			const mergedData = _.merge( {}, bubbleChatData, siteLeadsData );
			dataHelper.setAttribute( 'recommendation.siteleads', mergedData );
			dataHelper.setAttribute(
				'recommendation.bubbleChat',
				{},
				{ unset: true }
			);
		}
	};
	useEffect( () => {
		onMoveSiteLeadsDataToNewProperty();
	}, [] );
};

const Link = LinkCompose( Component );
export { Component, Link };
