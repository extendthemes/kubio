import _ from 'lodash';
import { __ } from '@wordpress/i18n';
import { useSelect, useDispatch } from '@wordpress/data';
import { FormToggle } from '@wordpress/components';
import { withComputedData, useTransformStyle } from '@kubio/core';
import {
	InlineLabeledControl,
	SeparatorHorizontalLine,
	RangeWithUnitControl,
	ToggleGroup,
	KubioPanelBody,
	ControlNotice,
} from '@kubio/controls';
import { ElementsEnum } from '../../elements';
import defaultValues from '../../block.json';
import { downarrowTypeOptions } from '../../config';
import { defaultIcon, defaultButton } from '../../default';
import { createBlock } from '@wordpress/blocks';
import DownArrowIcon from './icon';
import DownArrowButton from './button';

const styledInner = {
	styledComponent: ElementsEnum.INNER,
};

// the toolbar shows the parts in their own popovers: withPanel false, showOffsets / showOptions to pick them,
// showChildProperties false without the icon / button settings ( the toolbar has its own controls for them )
const Panel = ( {
	computed,
	dataHelper,
	withPanel = true,
	showOffsets = true,
	showOptions = true,
	showChildProperties = true,
} ) => {
	const { horizontalOffset, verticalOffset, downarrowType } = computed;
	const hasBounce = !! dataHelper.getProp( 'bounce' );
	const { getBlocksByClientId } = useSelect( ( select ) =>
		select( 'core/block-editor' )
	);
	const { insertBlock, removeBlocks } = useDispatch( 'core/block-editor' );

	const changeDownArrowType = ( newValue ) => {
		const childs = dataHelper.withChildren();
		childs.forEach( ( child ) => {
			let childBlock = getBlocksByClientId( child.clientId );
			childBlock = childBlock[ 0 ];
			removeBlocks( childBlock.clientId, true );
		} );

		dataHelper.setProp( 'downarrowType', newValue );

		// ADD NEW BLOCK
		let block = {};
		if ( 'icon' === newValue ) {
			block = createBlock( ...defaultIcon );
		} else if ( 'button' === newValue ) {
			block = createBlock( ...defaultButton );
		}
		insertBlock( block, 0, dataHelper.clientId, false );
	};

	const content = (
		<>
			{ showOptions && (
				<>
					<InlineLabeledControl
						label={ __( 'Bounce animation', 'kubio' ) }
					>
						<FormToggle
							checked={ hasBounce }
							onChange={ () => {
								const newValue =
									! dataHelper.getProp( 'bounce' );
								dataHelper.setProp( 'bounce', newValue );
							} }
						/>
					</InlineLabeledControl>
					{ /* the canvas stops the bounce while the arrow is selected ( component.js ) */ }
					{ hasBounce && (
						<ControlNotice
							showLabel={ false }
							content={ __(
								'The animation is paused while the block is selected.',
								'kubio'
							) }
						/>
					) }
				</>
			) }

			{ showOptions && showOffsets && (
				<SeparatorHorizontalLine fit={ false } />
			) }

			{ showOffsets && (
				<>
					<RangeWithUnitControl
						label={ __( 'Horizontal offset', 'kubio' ) }
						min={ -500 }
						max={ 500 }
						step={ 1 }
						capMin={ false }
						{ ...horizontalOffset }
						{ ...styledInner }
					/>

					<RangeWithUnitControl
						label={ __( 'Vertical offset', 'kubio' ) }
						min={ -500 }
						max={ 500 }
						step={ 1 }
						capMin={ false }
						{ ...verticalOffset }
						{ ...styledInner }
					/>
				</>
			) }

			{ showOptions && (
				<>
					<SeparatorHorizontalLine fit={ false } />

					<ToggleGroup
						label={ __( 'Type', 'kubio' ) }
						value={ downarrowType }
						options={ downarrowTypeOptions }
						onChange={ changeDownArrowType }
					/>
				</>
			) }

			{ showChildProperties && (
				<>
					<DownArrowIcon />
					<DownArrowButton />
				</>
			) }
		</>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody title={ __( 'Options', 'kubio' ) }>
			{ content }
		</KubioPanelBody>
	);
};

function getDefaultValue( path ) {
	return _.get(
		defaultValues.supports.kubio.default,
		`style.descendants.${ path }`
	);
}

const useComputed = ( dataHelper ) => {
	/**
	 * The vertical and horizontal offset values
	 */
	const transformDataHelper = useTransformStyle( dataHelper );

	// Transform X
	let unsetValue = getDefaultValue( 'inner.transform.translate[0].value' );
	const horizontalOffset = transformDataHelper.useStylePath(
		'transform.translate.x',
		{
			unsetValue,
			styledInner,
		},
		unsetValue
	);

	// Transform Y
	unsetValue = getDefaultValue( 'inner.transform.translate[1].value' );
	const verticalOffset = transformDataHelper.useStylePath(
		'transform.translate.y',
		{
			unsetValue,
			styledInner,
		},
		unsetValue
	);

	return {
		horizontalOffset,
		verticalOffset,
		dataHelper,
		downarrowType: dataHelper.getProp( 'downarrowType', 'icon' ),
	};
};
const DownArrowOptions = withComputedData( useComputed )( Panel );

export default DownArrowOptions;
