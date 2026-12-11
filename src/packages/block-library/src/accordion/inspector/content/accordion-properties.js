import { __ } from '@wordpress/i18n';
import {
	IconPickerWithPath,
	SeparatorHorizontalLine,
	SortableCollapseGroupWithData,
	RangeWithUnitWithPath,
	ToggleControl,
	KubioPanelBody,
} from '@kubio/controls';
import {
	useOwnerDocumentContext,
	withComputedData,
	WithDataPathTypes,
} from '@kubio/core';

import { DataHelperContextFromClientId } from '@kubio/inspectors';

import { ElementsEnum } from '../../blocks/accordion/elements';
import { AccordionItemProperties } from './accordion-item-properties';
import { generateSlug } from '@kubio/utils';
import { useAccordionContext } from '../../context';

const AccordionItemsControls_ = ( { computed } ) => {
	const { afterAddHook, openMultipleItems } = computed;
	const { setActiveItem, currentAccordionSlugs } = useAccordionContext();

	return (
		<SortableCollapseGroupWithData
			// titleGetter={titleGetter}
			titlePath={ 'title' }
			afterAddHook={ afterAddHook }
			afterDuplicateHook={ afterAddHook }
			activeItems={ currentAccordionSlugs }
			onSelect={ ( item ) => setActiveItem( item.id ) }
			allowMultipleExpanded={ openMultipleItems.value }
			label={ __( 'Accordion items', 'kubio' ) }
			iconGetter={ () => false }
		>
			{ ( item ) => {
				return (
					<DataHelperContextFromClientId clientId={ item.clientId }>
						<AccordionItemProperties
							openMultipleItems={ openMultipleItems.value }
						/>
					</DataHelperContextFromClientId>
				);
			} }
		</SortableCollapseGroupWithData>
	);
};

const OpenMultipleItemsToggle_ = ( { computed } ) => {
	const { openMultipleItems } = computed;
	return (
		<ToggleControl
			label={ __( 'Allow multiple items open', 'kubio' ) }
			{ ...openMultipleItems }
		/>
	);
};

const AccordionIconPickers = () => {
	return (
		<>
			<IconPickerWithPath
				label={ __( 'Normal Icon', 'kubio' ) }
				path="accordionItems.normalIcon"
				type={ WithDataPathTypes.PROP }
			/>
			<IconPickerWithPath
				label={ __( 'Active Icon', 'kubio' ) }
				path="accordionItems.activeIcon"
				type={ WithDataPathTypes.PROP }
			/>
		</>
	);
};

const Component = () => {
	return (
		<KubioPanelBody title={ __( 'Accordion Properties', 'kubio' ) }>
			<AccordionItemsControls />

			<SeparatorHorizontalLine />

			<OpenMultipleItemsToggle />

			<SeparatorHorizontalLine />

			<AccordionIconPickers />

			<RangeWithUnitWithPath
				label={ __( 'Icon size', 'kubio' ) }
				max={ 30 }
				path={ 'size' }
				style={ ElementsEnum.ICON }
				type={ WithDataPathTypes.STYLE }
			/>
		</KubioPanelBody>
	);
};

const useAccordionItemsHooks = ( dataHelper ) => {
	const { ownerDocument } = useOwnerDocumentContext();

	const afterAddHook = ( itemDataHelper ) => {
		const title = itemDataHelper.getAttribute( 'title' );
		const newSlug = generateSlug( title, ownerDocument );
		itemDataHelper.setAttribute( 'slug', newSlug );
	};
	const { setOnlyActiveItem, currentAccordionSlugs } = useAccordionContext();

	const openMultiOnChange = ( newValue ) => {
		if ( newValue === false ) {
			if ( currentAccordionSlugs.length ) {
				const lastSlug =
					currentAccordionSlugs[ currentAccordionSlugs.length - 1 ];
				setOnlyActiveItem( lastSlug );
			}

			const children = dataHelper.withChildren();
			let firstItemOpened = false;
			children.forEach( ( accordionItemData ) => {
				if ( accordionItemData.getAttribute( 'openByDefault' ) ) {
					if ( firstItemOpened ) {
						accordionItemData.setAttribute(
							'openByDefault',
							false
						);
					} else {
						firstItemOpened = true;
					}
				}
			} );
		}
		dataHelper.setProp( 'openMultipleItems', newValue );
	};
	const openMultipleItems = {
		value: dataHelper.getProp( 'openMultipleItems' ),
		onChange: openMultiOnChange,
	};

	const titleGetter = ( item, index ) => {
		return `Accordion item #${ index + 1 }`;
	};
	return {
		openMultipleItems,
		afterAddHook,
		titleGetter,
	};
};

const AccordionItemsControls = withComputedData( useAccordionItemsHooks )(
	AccordionItemsControls_
);
const OpenMultipleItemsToggle = withComputedData( useAccordionItemsHooks )(
	OpenMultipleItemsToggle_
);

const AccordionProperties = Component;

export {
	AccordionProperties,
	AccordionItemsControls,
	OpenMultipleItemsToggle,
	AccordionIconPickers,
	useAccordionItemsHooks,
};
