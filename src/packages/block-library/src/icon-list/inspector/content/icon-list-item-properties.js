import { withComputedData, WithDataPathTypes } from '@kubio/core';

import {
	IconPicker,
	InlineRichTextWithPath,
	LinkControlWithData,
	ToggleControl,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';

import { useMemo } from '@wordpress/element';

const IconListItemIconControls_ = ( { computed } ) => {
	const { useForAllProps, customDisabledProps, icon } = computed;

	return (
		<>
			<IconPicker path="icon" { ...icon } />

			<ToggleControl
				label={ __( 'Use this icon for all items', 'kubio' ) }
				{ ...useForAllProps }
			/>

			<ToggleControl
				label={ __( 'Disabled', 'kubio' ) }
				{ ...customDisabledProps }
			/>
		</>
	);
};

const IconListItemProperties_ = ( props ) => {
	const { computed, isSelected } = props;
	const { text, useForAllProps, customDisabledProps, icon } = computed;

	return (
		<>
			<IconPicker path="icon" { ...icon } />

			{ isSelected && (
				<InlineRichTextWithPath
					label={ __( 'Text', 'kubio' ) }
					{ ...text }
				/>
			) }

			<ToggleControl
				label={ __( 'Use this icon for all items', 'kubio' ) }
				{ ...useForAllProps }
			/>

			<ToggleControl
				label={ __( 'Disabled', 'kubio' ) }
				{ ...customDisabledProps }
			/>

			<LinkControlWithData />
		</>
	);
};

const useComputed = ( dataHelper ) => {
	return useMemo( () => {
		const iconValue = dataHelper.getAttribute( 'icon' );

		const useForAllProps = {
			value: dataHelper.getAttribute( 'useForAll' ),
			onChange: ( newValue ) => {
				const siblings = dataHelper.withSiblings();
				siblings.forEach( ( itemHelper ) => {
					if ( newValue && iconValue ) {
						itemHelper.setAttribute( 'icon', iconValue );
					}
					itemHelper.setAttribute( 'useForAll', newValue );
				} );
			},
		};

		const customDisabledProps = {
			value: dataHelper.getAttribute( 'disabledItem' ),
			onChange: ( newValue ) => {
				dataHelper.setAttribute( 'disabledItem', newValue );
			},
		};

		const text = {
			value: dataHelper.getAttribute( 'text' ),
			onChange: ( newContent ) => {
				dataHelper.setAttribute( 'text', newContent );
			},
		};

		const icon = {
			value: dataHelper.getAttribute( 'icon' ),
			onChange: ( newIcon ) => {
				const useForAll = dataHelper.getAttribute( 'useForAll' );

				if ( useForAll ) {
					const siblings = dataHelper.withSiblings();

					siblings.forEach( ( itemHelper ) => {
						itemHelper.setAttribute( 'icon', newIcon );
					} );
				}
				dataHelper.setAttribute( 'icon', newIcon );
			},
			type: WithDataPathTypes.ATTRIBUTE,
		};

		const link = {
			value: dataHelper.getAttribute( 'link' ),
			onChange: ( newLink ) => {
				dataHelper.setAttribute( 'link', newLink );
			},
		};

		return {
			text,
			icon,
			link,
			useForAllProps,
			customDisabledProps,
		};
	}, [ dataHelper ] );
};

const IconListItemProperties = withComputedData( useComputed )(
	IconListItemProperties_
);

const IconListItemIconControls = withComputedData( useComputed )(
	IconListItemIconControls_
);

export { IconListItemProperties, IconListItemIconControls };
