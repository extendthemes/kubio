import { __ } from '@wordpress/i18n';
import {
	HorizontalFlexAlignControlWithPath,
	SortableAccordion,
	IconPickerWithPath,
	InputControlWithPath,
	SelectControlWithPath,
	ToggleControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import _ from 'lodash';
import { ElementsEnum } from '../../elements';
import { properties } from '../../config';
import { useInheritedTextAlign } from '@kubio/global-data';

export const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.METADATACONTAINER,
};

const Panel = ( { computed } ) => {
	const { items, onToggleTarget, onMetaItemsSortEnd, defaultTextAlign } =
		computed;

	return (
		<>
			<KubioPanelBody title={ __( 'Metadata properties', 'kubio' ) }>
				<HorizontalFlexAlignControlWithPath
					label={ __( 'Horizontal align', 'kubio' ) }
					path="justifyContent"
					defaultValue={ defaultTextAlign }
					{ ...commonOptions }
				/>

				<SortableAccordion
					selectItem={ false }
					items={ items }
					allowDuplicate={ false }
					allowDelete={ false }
					onToggleTarget={ onToggleTarget }
					toggleTarget="check"
					onSortEnd={ onMetaItemsSortEnd }
					contentRendered={ ( item, index, isActive ) => (
						<MetaItem
							item={ item }
							index={ index }
							isActive={ isActive }
						/>
					) }
				/>

				<InputControlWithPath
					label={ __( 'Separator', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path={ 'separator' }
				/>

				<ToggleControlWithPath
					type={ WithDataPathTypes.ATTRIBUTE }
					path={ 'showIcons' }
					label={ __( 'Show icons', 'kubio' ) }
				/>
			</KubioPanelBody>
		</>
	);
};

export const MetaItem = ( props ) => {
	const { item, index, isActive } = props;

	const attributePath = `metadata[${ index }]`;
	const baseOptions = {
		mergeArrays: true,
	};
	return (
		<>
			{ item.value === 'date' && (
				<>
					<SelectControlWithPath
						label={ __( 'Date format', 'kubio' ) }
						options={ properties.dateFormatOptions }
						type={ WithDataPathTypes.ATTRIBUTE }
						path="dateFormat"
						{ ...baseOptions }
					/>
				</>
			) }
			<InputControlWithPath
				label={ __( 'Prefix', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				path={ `${ attributePath }.prefix` }
				useDebounce={ false }
				{ ...baseOptions }
			/>

			<InputControlWithPath
				label={ __( 'Suffix', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				path={ `${ attributePath }.suffix` }
				useDebounce={ false }
				{ ...baseOptions }
			/>

			{ isActive && (
				<IconPickerWithPath
					path={ `${ attributePath }.icon` }
					type={ WithDataPathTypes.ATTRIBUTE }
					{ ...baseOptions }
				/>
			) }
		</>
	);
};

export const useComputed = ( dataHelper ) => {
	const metadata = dataHelper.getAttribute( 'metadata', [] );
	const showIcons = dataHelper.getAttribute( 'showIcons', false );

	const enabledMeta = metadata.filter( ( item ) => item?.check );
	const items = metadata.map( ( item ) => {
		return {
			...item,
			title: item?.name,
		};
	} );

	const onToggleTarget = ( item, newValue, index ) => {
		//don't let it disable the last item
		if ( ! newValue && enabledMeta.length < 2 ) {
			return;
		}
		const path = `metadata.[${ index }].check`;
		dataHelper.setAttribute( path, newValue, { mergeArrays: true } );
	};

	const onMetaItemsSortEnd = ( { oldIndex, newIndex } ) => {
		const newItems = _.cloneDeep( items );
		const item = newItems.splice( oldIndex, 1 )[ 0 ];
		newItems.splice( newIndex, 0, item );

		dataHelper.setAttribute( 'metadata', newItems, { mergeData: false } );
	};
	const defaultTextAlign = useInheritedTextAlign();

	return {
		defaultTextAlign,
		items,
		onToggleTarget,
		onMetaItemsSortEnd,
		showIcons,
	};
};

const PanelWithData = withComputedData( useComputed )( Panel );

export default PanelWithData;
