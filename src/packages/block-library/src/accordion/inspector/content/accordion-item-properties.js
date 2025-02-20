import { InputControlWithPath, ToggleControl } from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';

const AccordionItemProperties_ = ( { computed } ) => {
	const { openByDefault } = computed;
	return (
		<>
			<InputControlWithPath
				label={ __( 'Title', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				path="title"
			/>

			<ToggleControl
				label={ __( 'Open by default', 'kubio' ) }
				{ ...openByDefault }
			/>
		</>
	);
};

const useComputed = ( dataHelper ) => {
	const accordionHelper = dataHelper.withParent();
	const openMultipleItems = accordionHelper.getProp( 'openMultipleItems' );

	const openByDefault = {
		value: dataHelper.getAttribute( 'openByDefault' ),
		onChange: ( newValue ) => {
			if ( newValue && ! openMultipleItems ) {
				const siblings = dataHelper.withSiblings();
				siblings.forEach( ( accordionItemHelper ) => {
					if (
						accordionItemHelper.clientId !== dataHelper.clientId
					) {
						accordionItemHelper.setAttribute(
							'openByDefault',
							false
						);
					}
				} );
			}
			dataHelper.setAttribute( 'openByDefault', newValue );
		},
	};

	return {
		openByDefault,
	};
};
const AccordionItemProperties = withComputedData( useComputed )(
	AccordionItemProperties_
);

export { AccordionItemProperties };
