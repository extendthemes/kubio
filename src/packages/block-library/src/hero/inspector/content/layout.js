import { PanelBody, FormToggle } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { compose } from '@wordpress/compose';
import { widthTypesOptions } from '../../../section/config';
import {
	CustomHeightControl,
	SelectControlWithPath,
	InlineLabeledControl,
	VerticalAlignControlWithPath,
} from '@kubio/controls';
import { SectionElementsEnum } from '../../../section/elements';
import { HeightTypesEnum } from '@kubio/style-manager';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { HeroLayout } from './controls/hero-layout';
import { useSelect, useDispatch } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import NamesOfBlocks from '../../../blocks-list';
import { defaultIcon } from '../../blocks/down-arrow/default';

const LayoutSection_ = ( { computed, dataHelper } ) => {
	const { heightProps, showContentPosition } = computed;
	const { getBlocksByClientId } = useSelect( ( select ) =>
		select( 'core/block-editor' )
	);
	const { insertBlock, removeBlocks, selectBlock } =
		useDispatch( 'core/block-editor' );

	// Check if down arrow exists.
	let hasDonwArrow = false;
	const childsHero = dataHelper.withChildren();
	childsHero.forEach( ( innerBlock ) => {
		if ( innerBlock.block.name === NamesOfBlocks.DOWN_ARROW ) {
			hasDonwArrow = true;
		}
	} );

	const handleDownArrowToggle = ( currentState ) => {
		const newValue = ! currentState;
		const parentClientId = dataHelper.clientId;
		const childs = dataHelper.withChildren();

		if ( newValue ) {
			let downArrowFound = false;
			childs.forEach( ( child ) => {
				let childBlock = getBlocksByClientId( child.clientId );
				if ( childBlock.length > 0 ) {
					childBlock = childBlock[ 0 ];
					if ( childBlock?.name === NamesOfBlocks.DOWN_ARROW ) {
						downArrowFound = true;
					}
				}
			} );

			if ( true !== downArrowFound ) {
				const iconBlock = createBlock( ...defaultIcon );
				const block = createBlock( NamesOfBlocks.DOWN_ARROW, {}, [
					iconBlock,
				] );
				const childsCount = dataHelper.withChildren().length;
				insertBlock( block, childsCount, parentClientId, false );
			}
		} else {
			childs.forEach( ( child ) => {
				let childBlock = getBlocksByClientId( child.clientId );
				if ( childBlock.length > 0 ) {
					childBlock = childBlock[ 0 ];
					if ( childBlock.name === NamesOfBlocks.DOWN_ARROW ) {
						removeBlocks( child.clientId, true );
					}
				}
			} );
		}
		selectBlock( parentClientId );
	};

	return (
		<PanelBody
			title={ __( 'Layout structure', 'kubio' ) }
			className={ 'kubio-section-layout-panel' }
		>
			<HeroLayout />
			<SelectControlWithPath
				options={ widthTypesOptions }
				label={ __( 'Container width', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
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
					type={ WithDataPathTypes.PROP }
				/>
			) }
			<InlineLabeledControl label={ __( 'Down arrow', 'kubio' ) }>
				<FormToggle
					checked={ hasDonwArrow }
					onChange={ () => {
						handleDownArrowToggle( hasDonwArrow );
					} }
				/>
			</InlineLabeledControl>
		</PanelBody>
	);
};

const LayoutSection = compose( [
	withComputedData( ( dataHelper ) => {
		const { removeBlocks } = useDispatch( 'core/block-editor' );
		const heightProps = dataHelper.useStylePath( 'customHeight', {
			styledComponent: SectionElementsEnum.OUTER,
		} );

		// Remove extra down arrows. Keep first found.
		let downArrowFound = false;
		const childsHero = dataHelper.withChildren();
		childsHero.forEach( ( innerBlock ) => {
			if ( innerBlock.block.name === NamesOfBlocks.DOWN_ARROW ) {
				if ( true === downArrowFound ) {
					removeBlocks( innerBlock.clientId, true );
				}
				downArrowFound = true;
			}
		} );

		return {
			showContentPosition: heightProps.value
				? heightProps?.value?.type !== HeightTypesEnum.FIT_TO_CONTENT
				: false,
			heightProps,
		};
	} ),
] )( LayoutSection_ );

export { LayoutSection };
