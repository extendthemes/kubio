import { useKubioBlockContext, withComputedData } from '@kubio/core';
import { ProMoreOptions, withCurrentOption } from '@kubio/pro';
import { BaseControl, ToggleControl } from '@wordpress/components';
import { useEvent } from '@wordpress/compose';
import { useCallback, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { link } from '@wordpress/icons';
import classNames from 'classnames';
import { merge } from 'lodash';
import { GutentagSelectControl, LinkConfig, URLInput } from '../../components';
import { LinkControl } from '../../components/link-control/link-control';
import { SelectControlWithPath } from '../../style-controls';
import { ToolbarPopover } from '../toolbar-popover';

const useComputed = ( dataHelper ) => {
	return useMemo( () => {
		const linkAttr = dataHelper.getAttribute( 'link', {} );
		const mergedValue = merge( {}, LinkConfig.defaultValue, linkAttr );
		const linkOpenValues = LinkConfig.linkOpen.values;
		const linkIs = {
			sameWindow: mergedValue.typeOpenLink === linkOpenValues.SAME_WINDOW,
			newWindow: mergedValue.typeOpenLink === linkOpenValues.NEW_WINDOW,
			lightbox: mergedValue.typeOpenLink === linkOpenValues.LIGHT_BOX,
		};
		return {
			link: mergedValue,
			linkIs,
		};
	}, [ dataHelper ] );
};

const LinkControlWithData = withComputedData( useComputed )( LinkControl );

// the width of the link popovers
export const LINK_POPOVER_WIDTH = 340;

// a stable object: KubioPopup merges it in a memo
const BASIC_LINK_SLOT = { enabled: true };

export const ToolbarLinkControl = ( { withMediaType = true } ) => {
	const { dataHelper } = useKubioBlockContext();
	const isActive =
		dataHelper.getAttribute( 'link.value', '' ).trim().length > 0;

	return (
		<ToolbarPopover
			// the link popovers are 340px wide ( the url field and the options )
			width={ LINK_POPOVER_WIDTH }
			icon={ link }
			label={ __( 'Link Settings', 'kubio' ) }
			isActive={ isActive }
		>
			<LinkControlWithData
				withPlainOptions={ true }
				withMediaType={ withMediaType }
			/>
		</ToolbarPopover>
	);
};

export const ToolbarLinkBasicControl = ( {
	value,
	onChange,
	withLightbox = true,
	withMediaType = true,
	onClose,
} ) => {
	const { value: linkValue, typeOpenLink, noFollow, lightboxMedia } = value;

	const href = ( linkValue || '' ).trim();

	const openLinkInOptions = useMemo( () => {
		const options = withCurrentOption(
			LinkConfig.linkOpen.options,
			typeOpenLink,
			__( 'Lightbox', 'kubio' )
		);
		return options.filter( ( option ) => {
			if ( withLightbox ) {
				return true;
			}
			return option.value !== LinkConfig.linkOpen.values.LIGHT_BOX;
		} );
	}, [ withLightbox, typeOpenLink ] );

	const onChangeEvent = useEvent( onChange );

	const onChangeTypeOpenLink = useCallback(
		( nextValue ) => {
			onChangeEvent( {
				...value,
				typeOpenLink: nextValue,
			} );
		},
		[ onChangeEvent, value ]
	);

	const onChangeHref = useCallback(
		( nextValue ) => {
			onChangeEvent( {
				...value,
				value: nextValue,
			} );
		},
		[ onChangeEvent, value ]
	);

	const onChangeNoFollow = useCallback(
		( nextValue ) => {
			onChangeEvent( {
				...value,
				noFollow: nextValue,
			} );
		},
		[ onChangeEvent, value ]
	);

	const onChangeLightboxMedia = useCallback(
		( nextValue ) => {
			onChangeEvent( {
				...value,
				lightboxMedia: nextValue,
			} );
		},
		[ onChangeEvent, value ]
	);

	const isLightbox = typeOpenLink === LinkConfig.linkOpen.values.LIGHT_BOX;

	return (
		<ToolbarPopover
			// the basic link ( e.g. the link format of a rich text field ): 340px like the other link popovers; its own
			// slot, so it opens above the popover that holds the rich text field
			width={ LINK_POPOVER_WIDTH }
			customSlotProps={ BASIC_LINK_SLOT }
			icon={ link }
			label={ __( 'Link Settings', 'kubio' ) }
			isActive={ href.length > 0 }
			onClose={ onClose }
		>
			<BaseControl
				className={ classNames(
					'kubio-link-control-container',
					'kubio-control'
				) }
			>
				<URLInput
					label={ __( 'Link', 'kubio' ) }
					value={ href }
					onChange={ onChangeHref }
					allowSettings={ false }
				/>
			</BaseControl>
			<GutentagSelectControl
				label={ __( 'Open link in', 'kubio' ) }
				value={ typeOpenLink }
				options={ openLinkInOptions }
				onChange={ onChangeTypeOpenLink }
				footer={
					withLightbox ? (
						<ProMoreOptions
							label={ __( 'More link options in PRO', 'kubio' ) }
							urlArgs={ { source: 'link', content: 'open-in' } }
						/>
					) : undefined
				}
			/>
			{ withMediaType && isLightbox && (
				<SelectControlWithPath
					label={ __( 'Media type', 'kubio' ) }
					value={ lightboxMedia }
					options={ LinkConfig.lightboxMedia.options }
					onChange={ onChangeLightboxMedia }
				/>
			) }
			<ToggleControl
				className={ 'kubio-toggle-control' }
				label={ __( 'Add nofollow', 'kubio' ) }
				checked={ noFollow }
				onChange={ onChangeNoFollow }
			/>
		</ToolbarPopover>
	);
};
