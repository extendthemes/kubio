import {
	ColorWithPath,
	GradientColorPickerWithPath,
	SeparatorHorizontalLine,
	ToggleGroup,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';

import { ToolbarButton } from '@wordpress/components';
import { useCallback, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { accordion, plusCircle, starFilled } from '@wordpress/icons';
import { ElementsEnum } from '../blocks/accordion/elements';
import { properties } from '../config';
import { useAccordionContext } from '../context';
import {
	AccordionIconPickers,
	AccordionItemsControls,
	OpenMultipleItemsToggle,
	useAccordionItemsHooks,
} from '../inspector/content/accordion-properties';
import { AccordionContentAlignControl } from '../inspector/style/content';
import { AccordionIconLayoutControls } from '../inspector/style/icon';
import { AccordionTitleAlignControl } from '../inspector/style/titles';

const titleOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.TITLE,
};

const AccordionStyle = () => {
	const [ state, setState ] = useState(
		properties.titlesStates.values.NORMAL
	);

	return (
		<>
			<ToggleGroup
				options={ properties.titlesStates.options }
				value={ state }
				onChange={ setState }
			/>
			<GradientColorPickerWithPath
				label={ __( 'Background', 'kubio' ) }
				path={ 'background' }
				state={ state }
				{ ...titleOptions }
			/>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				state={ state }
				{ ...titleOptions }
			/>
			<ColorWithPath
				label={ __( 'Icon color', 'kubio' ) }
				path={ 'fill' }
				state={ state }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.ICON }
			/>

			<SeparatorHorizontalLine />
			<AccordionTitleAlignControl
				label={ __( 'Title align', 'kubio' ) }
			/>
			<AccordionContentAlignControl
				label={ __( 'Content align', 'kubio' ) }
			/>
		</>
	);
};

const AddAccordionItem = ( { dataHelper } ) => {
	const { afterAddHook } = useAccordionItemsHooks( dataHelper );
	const { setActiveItem } = useAccordionContext();

	const onAdd = useCallback( async () => {
		const items = dataHelper.withChildren();
		const lastItem = items[ items.length - 1 ];

		if ( ! lastItem ) {
			return;
		}

		const newItemDataHelper = await dataHelper.duplicate( {
			clientId: lastItem.clientId,
			unlink: true,
			selectDuplicate: false,
		} );

		afterAddHook( newItemDataHelper );
		setActiveItem( newItemDataHelper.clientId );
	}, [ dataHelper, afterAddHook, setActiveItem ] );

	return (
		<ToolbarButton
			icon={ plusCircle }
			label={ __( 'Add item', 'kubio' ) }
			onClick={ onAdd }
		/>
	);
};

const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	return (
		<>
			<ToolbarRegion name="content">
				<ToolbarPopover
					icon={ starFilled }
					label={ __( 'Icon', 'kubio' ) }
				>
					<AccordionIconPickers />
					<AccordionIconLayoutControls />
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="items">
				<AddAccordionItem dataHelper={ dataHelper } />
				<ToolbarPopover
					size="large"
					icon={ accordion }
					label={ __( 'Accordion items', 'kubio' ) }
				>
					<OpenMultipleItemsToggle />
					<SeparatorHorizontalLine />
					<AccordionItemsControls />
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<AccordionStyle />
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );

export { Toolbar };
