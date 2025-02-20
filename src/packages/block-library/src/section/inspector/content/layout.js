import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { compose } from '@wordpress/compose';
import {
	CustomHeightControl,
	SelectControlWithPath,
	ToggleControl,
	PopoverOptionsButton,
	VerticalAlignControlWithPath,
	RangeControl,
	InputControlWithPath,
} from '@kubio/controls';
import { widthTypesOptions } from '../../config';
import { SectionElementsEnum } from '../../elements';
import { useDispatch } from '@wordpress/data';
import { HeightTypesEnum } from '@kubio/style-manager';
import _ from 'lodash';
import {
	createBlockWithDataHelper,
	withComputedData,
	WithDataPathTypes,
} from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';
const OVERLAP_DEFAULT_VALUE = 150;
const LayoutSection_ = ( { computed } ) => {
	const {
		heightProps,
		sectionHeader,
		showContentPosition,
		overlapProps,
		isOverlapped,
	} = computed;
	return (
		<PanelBody
			title={ __( 'Layout structure', 'kubio' ) }
			className={ 'kubio-section-layout-panel' }
		>
			<SelectControlWithPath
				options={ widthTypesOptions }
				label={ __( 'Container width', 'kubio' ) }
				type="prop"
				path="width"
			/>

			<CustomHeightControl
				label={ __( 'Container height', 'kubio' ) }
				{ ...heightProps }
			/>

			{ showContentPosition && (
				<VerticalAlignControlWithPath
					label={ __( 'Content position', 'kubio' ) }
					path="verticalAlign"
					type="prop"
				/>
			) }

			<ToggleControl
				label={ __( 'Enable section header', 'kubio' ) }
				{ ...sectionHeader }
			/>

			<PopoverOptionsButton
				label={ __( 'Overlap previous section', 'kubio' ) }
				toggable={ true }
				onToggleChange={ ( shouldOverlap ) =>
					overlapProps?.onChange(
						shouldOverlap ? OVERLAP_DEFAULT_VALUE : 0
					)
				}
				enabled={ isOverlapped }
				popoverWidth={ 300 }
				popupContent={
					<>
						<RangeControl
							{ ...overlapProps }
							min={ 0 }
							max={ 200 }
							label={ __( 'Overlap height', 'kubio' ) }
						/>
						<InputControlWithPath
							label={ __( 'Depth (z-index)', 'kubio' ) }
							type={ WithDataPathTypes.INNER }
							path="z-index"
							min={ 0 }
							numeric={ true }
							inline={ true }
							allowReset={ true }
							className={ 'column-depth-control' }
						/>
					</>
				}
			/>
		</PanelBody>
	);
};

const HEADER_PROP_PATH = 'meta.isHeader';

const getSectionHeader = ( children ) => {
	return _.find( children, ( dataHelper ) => {
		if ( dataHelper.getProp( HEADER_PROP_PATH ) ) {
			return true;
		}
	} );
};

const getDefaultSectionHeader = () => {
	const row = createBlockWithDataHelper(
		NamesOfBlocks.ROW,
		( blockDataHelper ) => {
			blockDataHelper.setProp( HEADER_PROP_PATH, true );
			blockDataHelper.setProp( 'layout', {
				itemsPerRow: 1,
				equalWidth: false,
				equalHeight: true,
			} );
		}
	);

	const headingColumn = createBlockWithDataHelper(
		NamesOfBlocks.COLUMN,
		( blockDataHelper ) => {
			blockDataHelper.setLocalStyle(
				'columnWidth',
				{
					type: 'custom',
					custom: {
						value: 80,
						unit: '%',
					},
				},
				{ styledComponent: 'container' }
			);
		}
	);

	// const subTitleColumn = createBlockWithDataHelper(
	// 	NamesOfBlocks.COLUMN,
	// 	(/*blockDataHelper*/) => {}
	// );

	const heading = createBlockWithDataHelper(
		'kubio/heading',
		( blockDataHelper ) => {
			blockDataHelper.setProp( 'level', 2 );
		}
	);

	const subTitle = createBlockWithDataHelper(
		'kubio/text',
		( blockDataHelper ) => {
			blockDataHelper.setAttribute(
				'content',
				__( 'And the subtitle is better', 'kubio' )
			);
		}
	);

	headingColumn.innerBlocks = [ heading, subTitle ];
	// subTitleColumn.innerBlocks = [];
	row.innerBlocks = [ headingColumn ];
	return row;
};

const LayoutSection = compose( [
	withComputedData( ( dataHelper ) => {
		const children = dataHelper.withChildren();

		const { insertBlock, removeBlock } = useDispatch( 'core/block-editor' );

		const heightProps = dataHelper.useStylePath( 'customHeight', {
			styledComponent: SectionElementsEnum.OUTER,
		} );

		const header = getSectionHeader( children );

		const sectionHeader = {
			value: !! header,
			onChange: ( value ) => {
				if ( value ) {
					const defaultHeader = getDefaultSectionHeader();
					insertBlock(
						defaultHeader,
						0,
						dataHelper?.clientId,
						false
					);
				} else {
					removeBlock( header.clientId );
				}
			},
		};

		const overlapProps = {
			value: Math.abs(
				dataHelper.getStyle(
					'margin.top.value',
					{},
					{
						styledComponent: SectionElementsEnum.INNER,
					}
				)
			),
			onChange: ( newValue ) => {
				dataHelper.setStyle( 'margin.top.value', -newValue, {
					styledComponent: SectionElementsEnum.INNER,
				} );
			},
			onReset: () => {
				dataHelper.setStyle(
					'margin.top.value',
					-OVERLAP_DEFAULT_VALUE,
					{
						styledComponent: SectionElementsEnum.INNER,
					}
				);
			},
		};

		return {
			isOverlapped: !! overlapProps?.value,
			showContentPosition: heightProps.value
				? heightProps?.value?.type !== HeightTypesEnum.FIT_TO_CONTENT
				: false,
			overlapProps,
			heightProps,
			sectionHeader,
		};
	} ),
] )( LayoutSection_ );

export { LayoutSection };
