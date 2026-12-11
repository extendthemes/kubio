import { __ } from '@wordpress/i18n';
import { createInterpolateElement, useState } from '@wordpress/element';
import { dispatch, withSelect } from '@wordpress/data';
import { Button } from '@wordpress/components';
import _ from 'lodash';
import {
	withComputedData,
	WithDataPathTypes,
	withObserveOtherBlocks,
} from '@kubio/core';
import {
	ControlNotice,
	SeparatorHorizontalLine,
	ColorWithPath,
	ToggleGroup,
	BordersAndRadiusWithPath,
	GradientColorPickerWithPath,
	GutentagSelectControl,
	RangeWithUnitWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { useInheritedTypographyValue } from '@kubio/global-data';
import { DataHelperContextFromClientId } from '@kubio/inspectors';

import { ElementsEnum } from '../../elements';
import { properties } from './config';
import { compose } from '@wordpress/compose';

const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.ICON,
};

const Component_ = ( props ) => {
	const { computed, clientData, withPanel = true } = props;
	// the block toolbar of an icon leaves the style type to the sidebar and the social icons toolbar
	const withStyleType = withPanel;
	const { clientId } = clientData;

	const {
		iconSpacing,
		iconPadding,
		styleType,
		borderColor,
		iconSize,
		currentState,
		setCurrentState,
		parentDataHelper,
	} = computed;

	const selectedClientId =
		styleType.value !== 'individual' ? parentDataHelper.clientId : clientId;

	// the toolbar has no style type: the styles of all the icons ( shared or official ) say so, the style type is on
	// the Social icons block ( the link selects it )
	const sharedStylesNotice = ! withStyleType &&
		styleType.value !== 'individual' && (
			<ControlNotice
				showLabel={ false }
				content={ createInterpolateElement(
					__(
						'Shared by all icons. Change this in <link>Social icons</link>.',
						'kubio'
					),
					{
						link: (
							<Button
								variant="link"
								onClick={ () =>
									dispatch( 'core/block-editor' ).selectBlock(
										parentDataHelper.clientId
									)
								}
							/>
						),
					}
				) }
			/>
		);

	const controls = (
		<>
			{ sharedStylesNotice }
			{ withStyleType && (
				<GutentagSelectControl
					label={ __( 'Style type', 'kubio' ) }
					options={ properties.styleTypeOptions }
					{ ...styleType }
				/>
			) }

			<DataHelperContextFromClientId clientId={ selectedClientId }>
				{ withStyleType && <SeparatorHorizontalLine fit={ false } /> }

				<ToggleGroup
					label={ __( 'State', 'kubio' ) }
					options={ properties.stateToggle.options }
					value={ currentState }
					onChange={ setCurrentState }
				/>

				{ styleType.value !== 'official' && (
					<ColorWithPath
						label={ __( 'Icon color', 'kubio' ) }
						showReset={ true }
						path={ 'fill' }
						{ ...commonOptions }
						state={ currentState }
					/>
				) }

				<GradientColorPickerWithPath
					label={ __( 'Icon background', 'kubio' ) }
					showReset={ true }
					path={ 'background' }
					{ ...commonOptions }
					state={ currentState }
				/>

				<ColorWithPath
					label={ __( 'Border color', 'kubio' ) }
					showReset={ true }
					path={ [
						'border.top.color',
						'border.bottom.color',
						'border.left.color',
						'border.right.color',
					] }
					{ ...commonOptions }
					state={ currentState }
					defaultValue={ borderColor[ currentState ] }
				/>

				<SeparatorHorizontalLine fit={ false } />

				<RangeWithUnitWithPath
					label={ __( 'Icon size', 'kubio' ) }
					capMin={ true }
					path={ 'size' }
					style={ ElementsEnum.ICON }
					{ ...iconSize }
				/>

				<RangeWithUnitWithPath
					label={ __( 'Icon spacing', 'kubio' ) }
					max={ 50 }
					path={ 'margin.right' }
					style={ ElementsEnum.ICON }
					{ ...iconSpacing }
				/>

				<RangeWithUnitWithPath
					label={ __( 'Icon padding', 'kubio' ) }
					capMin={ true }
					path={ [
						'padding.top',
						'padding.bottom',
						'padding.left',
						'padding.right',
					] }
					max={ 50 }
					style={ ElementsEnum.ICON }
					{ ...iconPadding }
				/>

				<SeparatorHorizontalLine fit={ false } />

				<BordersAndRadiusWithPath
					type="style"
					style={ ElementsEnum.ICON }
					path={ 'border' }
					withColor={ false }
				/>
			</DataHelperContextFromClientId>
		</>
	);

	// the block toolbar shows the same controls, without the panel
	if ( ! withPanel ) {
		return controls;
	}

	return (
		<KubioPanelBody
			title={ __( 'Icon style', 'kubio' ) }
			initialOpen={ true }
		>
			{ controls }
		</KubioPanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const parentDataHelper = dataHelper.withParent();
	const [ currentState, setCurrentState ] = useState(
		properties.stateToggle.values.NORMAL
	);

	const commonStoreOptions = {
		styledComponent: ElementsEnum.ICON,
	};

	const parentStyle = ( style ) => {
		return parentDataHelper.getStyle( style, '', commonStoreOptions );
	};

	const styleTypeValue = parentDataHelper.getProp( 'styleType', 'shared' );
	const styleType = {
		value: styleTypeValue,
		onChange: ( newStyleType ) => {
			onChangeStyleType( {
				oldStyleType: styleTypeValue,
				newStyleType,
				parentDataHelper,
				selectedChildDataHelper: dataHelper,
			} );
		},
	};

	const borderColor = {
		normal: useInheritedTypographyValue( 'a', 'color' ),
		hover: useInheritedTypographyValue( 'a', 'states.hover.color' ),
	};

	const iconSize = {
		value: dataHelper.getStyle(
			'size',
			parentStyle( 'size' ),
			commonStoreOptions
		),
	};

	const iconSpacing = {
		value: dataHelper.getStyle(
			'margin.right',
			parentStyle( 'margin.right' ),
			commonStoreOptions
		),
	};

	const iconPadding = {
		value: dataHelper.getStyle(
			'padding.right',
			parentStyle( 'padding.right' ),
			commonStoreOptions
		),
	};

	return {
		iconSpacing,
		iconPadding,
		styleType,
		borderColor,
		iconSize,
		currentState,
		setCurrentState,
		parentDataHelper,
	};
};

const socialIconCompose = compose(
	withSelect( ( select, { clientId } ) => {
		const parentClientId =
			select( 'core/block-editor' ).getBlockRootClientId( clientId );
		return {
			parentClientId,
		};
	} ),
	withObserveOtherBlocks( ( select, { parentClientId } ) => {
		return parentClientId;
	} ),
	withComputedData( useComputed )
);

const onChangeStyleType = ( {
	oldStyleType,
	newStyleType,
	parentDataHelper,
	selectedChildDataHelper,
} ) => {
	const childrenDataHelpers = parentDataHelper.withChildren();
	const individualChildDataHelper = selectedChildDataHelper
		? selectedChildDataHelper
		: childrenDataHelpers[ 0 ];

	const commonStoreOptions = {
		styledComponent: 'icon',
	};

	const commonStoreOptionsFromRoot = {
		...commonStoreOptions,
		fromRoot: true,
	};

	const commonStoreOptionsNoMerge = {
		...commonStoreOptions,
		mergeData: false,
	};

	//to do handle media
	const setFillInBothStates = function ( color, dataHelper ) {
		dataHelper.setStyle( 'fill', color, {
			...commonStoreOptions,
			state: 'normal',
		} );

		dataHelper.setStyle( 'fill', color, {
			...commonStoreOptions,
			state: 'hover',
		} );
	};

	const backupColorsBeforeOfficial = () => {
		const normalColor = parentDataHelper.getStyle( 'fill', null, {
			...commonStoreOptions,
			state: 'normal',
		} );

		const hoverColor = parentDataHelper.getStyle( 'fill', null, {
			...commonStoreOptions,
			state: 'hover',
		} );

		const backupData = {
			normal: normalColor,
			hover: hoverColor,
		};
		parentDataHelper.setProp( 'backupColors', backupData );
	};

	const restoreColorsAfterOfficial = () => {
		const backupColors = parentDataHelper.getProp( 'backupColors' );
		const normalColor = backupColors?.normal || 'rgba(0, 0, 0, 0.5)';
		const hoverColor =
			backupColors?.hover || 'rgba(var(--kubio-color-1),1)';

		const normalStoreOptions = {
			...commonStoreOptions,
			state: 'normal',
		};

		const hoverStoreOptions = {
			...commonStoreOptions,
			state: 'hover',
		};
		parentDataHelper.setStyle( 'fill', normalColor, normalStoreOptions );

		parentDataHelper.setStyle( 'fill', hoverColor, hoverStoreOptions );

		childrenDataHelpers.forEach( ( child ) => {
			child.unsetStyle( 'fill', null, normalStoreOptions );
			child.unsetStyle( 'fill', null, hoverStoreOptions );
		} );
	};

	const moveStyleToShared = () => {
		const parentStyle = parentDataHelper.getStyle(
			'',
			{},
			commonStoreOptionsFromRoot
		);
		const childStyle = individualChildDataHelper.getStyle(
			'',
			{},
			commonStoreOptionsFromRoot
		);

		const mergedValue = _.merge( {}, parentStyle, childStyle );
		childrenDataHelpers.forEach( ( child ) => {
			child.unsetStyle( '', null, commonStoreOptionsNoMerge );
		} );

		parentDataHelper.setStyle( '', mergedValue, commonStoreOptionsNoMerge );
	};

	const moveStyleToIndividual = () => {
		const parentStyle = parentDataHelper.getStyle(
			'',
			{},
			commonStoreOptionsFromRoot
		);
		childrenDataHelpers.forEach( ( child ) => {
			child.setStyle( '', parentStyle, commonStoreOptionsNoMerge );
		} );

		parentDataHelper.unsetStyle( '', null, commonStoreOptionsNoMerge );
	};

	const previousWasOfficial = oldStyleType === 'official';
	const previousWasIndividual = oldStyleType === 'individual';

	switch ( newStyleType ) {
		case 'official':
			if ( previousWasIndividual ) {
				moveStyleToShared();
			}
			backupColorsBeforeOfficial( parentDataHelper );
			childrenDataHelpers.forEach( ( child ) => {
				const tmp = child.getAttribute( 'icon' );
				const iconName = tmp.name.split( '/' ).pop();
				const colorProp = properties.objectColorIcons.find(
					( elem ) =>
						elem.name === iconName ||
						elem.name + '-square' === iconName
				);
				if ( ! colorProp ) {
					return;
				}
				setFillInBothStates( colorProp.color, child );
			} );
			break;
		case 'individual':
			if ( previousWasOfficial ) {
				restoreColorsAfterOfficial();
			}
			moveStyleToIndividual();
			break;
		case 'shared':
			if ( previousWasOfficial ) {
				restoreColorsAfterOfficial();
			}
			if ( previousWasIndividual ) {
				moveStyleToShared();
			}

			break;
	}

	parentDataHelper.setProp( 'styleType', newStyleType );
};

const Component = socialIconCompose( Component_ );
export { onChangeStyleType };
export default Component;
