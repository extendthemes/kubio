import { EMPTY_ARRAY } from '@kubio/constants';
import {
	HorizontalTextAlignControlWithPath,
	IconPickerWithPath,
	InlineRichTextWithPath,
	KubioPanelBody,
	LinkRecommendationsControlWithData,
	SeparatorHorizontalLine,
	ToggleControlWithPath,
} from '@kubio/controls';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { AddItemIcon } from '@kubio/icons';
import { DataHelperContextFromClientId } from '@kubio/inspectors';

import { Button } from '@wordpress/components';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../../blocks-list';
import { ElementsEnum } from '../../../button-group/elements';
import LinkGroupProperties from '../../../link-group/inspector/content/group-propeties';
import { ButtonSize } from './button-size/component';

const Component_ = ( props ) => {
	const {
		withInspector = true,
		withPanel = true,
		withRecommendationsControl,
		hasVideoParent,
	} = props;

	const { groupClientId, showGroup } = props.computed;
	const showButtonActionPicker =
		withRecommendationsControl && ! hasVideoParent;

	if ( withInspector ) {
		return (
			<>
				{ withPanel ? (
					<>
						{ showButtonActionPicker && (
							<KubioPanelBody
								title={ __( 'Button Action', 'kubio' ) }
							>
								<LinkRecommendationsControlWithData />
							</KubioPanelBody>
						) }

						<KubioPanelBody
							title={ __( 'Button Properties', 'kubio' ) }
							initialOpen={
								showButtonActionPicker ? false : true
							}
						>
							<ButtonControls { ...props } />
						</KubioPanelBody>
					</>
				) : (
					<ButtonControls { ...props } />
				) }
				{ showGroup && (
					<DataHelperContextFromClientId clientId={ groupClientId }>
						<LinkGroupProperties
							panelLabel={ __( 'Button Group', 'kubio' ) }
							addButtonText={ __( 'Add button', 'kubio' ) }
							alignLabel={ __( 'Button group align', 'kubio' ) }
							spaceBetweenLabel={ __(
								'Space between buttons',
								'kubio'
							) }
							initialOpen={
								showButtonActionPicker ? false : true
							}
						/>
					</DataHelperContextFromClientId>
				) }
			</>
		);
	}

	return (
		<>
			{ withPanel ? (
				<>
					<KubioPanelBody
						title={ __( 'Button Properties', 'kubio' ) }
					>
						<ButtonControls { ...props } />
					</KubioPanelBody>
				</>
			) : (
				<ButtonControls { ...props } />
			) }
			{ showGroup && (
				<DataHelperContextFromClientId clientId={ groupClientId }>
					<LinkGroupProperties
						panelLabel={ __( 'Button Group', 'kubio' ) }
						addButtonText={ __( 'Add button', 'kubio' ) }
						alignLabel={ __( 'Button group align', 'kubio' ) }
						spaceBetweenLabel={ __(
							'Space between buttons',
							'kubio'
						) }
					/>
				</DataHelperContextFromClientId>
			) }
		</>
	);
};

const ButtonControls = ( {
	computed,
	withAlign,
	buttonPropsBefore,
	buttonPropsAfter,
	dataHelper,
	alignClientId: specificAlignId = null,
} ) => {
	const {
		showIcon,
		onAdd,
		groupClientId,
		showGroup,
		isOutsideOfGroup,
		groupTextAlign,
	} = computed;

	let alignClientId = null;

	if ( specificAlignId ) {
		alignClientId = specificAlignId;
	} else {
		alignClientId = groupClientId ? groupClientId : dataHelper.clientId;
	}

	const onTextChange = () => {
		const iconSpacingStoreOptions = {
			styledComponent: ElementsEnum.ICON,
		};
		const none = {
			value: 0,
			unit: 'px',
		};

		const { left, right } = dataHelper.getStyle(
			'margin',
			{},
			iconSpacingStoreOptions
		);

		if ( dataHelper.getAttribute( 'text' ) === '' ) {
			if ( left?.value || right?.value ) {
				const newMargin = {
					right: none,
					left: none,
				};

				dataHelper.setStyle(
					'margin',
					newMargin,
					iconSpacingStoreOptions
				);
			}
		}
	};

	return (
		<>
			{ buttonPropsBefore }

			<InlineRichTextWithPath
				label={ __( 'Button text', 'kubio' ) }
				path={ 'text' }
				type={ WithDataPathTypes.ATTRIBUTE }
				onTextChange={ onTextChange }
			/>

			<SeparatorHorizontalLine />

			<ButtonSize />

			<ToggleControlWithPath
				label={ __( 'Display icon', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
				path="showIcon"
			/>

			{ showIcon && (
				<IconPickerWithPath
					path="icon.name"
					type={ WithDataPathTypes.ATTRIBUTE }
				/>
			) }

			{ ! showGroup && withAlign && (
				<DataHelperContextFromClientId clientId={ alignClientId }>
					<SeparatorHorizontalLine />

					<HorizontalTextAlignControlWithPath
						label={ __( 'Button align', 'kubio' ) }
						type={ WithDataPathTypes.STYLE }
						path={ 'textAlign' }
						defaultValue={ groupTextAlign }
						style={ ElementsEnum.SPACING }
					/>
				</DataHelperContextFromClientId>
			) }

			{ ! showGroup && (
				<>
					{ ! isOutsideOfGroup && (
						<div className="components-base-control">
							<Button
								isPrimary
								icon={ AddItemIcon }
								onClick={ onAdd }
								className={
									'kubio-button-group-button sortable-collapse__add-button'
								}
							>
								{ __( 'Add button', 'kubio' ) }
							</Button>
						</div>
					) }
					{ buttonPropsAfter }
				</>
			) }
		</>
	);
};

const useComputed = ( dataHelper ) => {
	const groupColibriData = dataHelper.withParent();
	let groupClientId = null;
	let groupTextAlign = null;
	let isOutsideOfGroup = true;

	if ( groupColibriData ) {
		const groupSpacingStoreOptions = {
			styledComponent: ElementsEnum.SPACING,
		};

		groupClientId =
			groupColibriData.blockName === NamesOfBlocks.BUTTON_GROUP
				? groupColibriData?.clientId
				: false;

		groupTextAlign = groupColibriData.useStylePath(
			'textAlign',
			groupSpacingStoreOptions
		);

		isOutsideOfGroup =
			groupColibriData.blockName !== NamesOfBlocks.BUTTON_GROUP;
	}

	const { childrenIds } = useSelect( ( select ) => {
		if ( ! groupClientId ) {
			return { childrenIds: EMPTY_ARRAY };
		}
		const { getBlockOrder } = select( 'core/block-editor' );

		return {
			childrenIds: groupClientId ? getBlockOrder( groupClientId ) : [],
		};
	} );

	const showGroup = groupClientId && childrenIds?.length > 1;
	const onAdd = () => {
		dataHelper.duplicate( {
			unlink: true,
			selectDuplicate: false,
		} );
	};

	return {
		showIcon: dataHelper.getProp( 'showIcon' ),
		isOutsideOfGroup,
		groupTextAlign,
		showGroup,
		onAdd,
		groupClientId,
	};
};

const Component = compose( [
	withComputedData( useComputed ),
	createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const { dataHelper } = ownProps;
			const hasVideoParent =
				dataHelper.getParentBlockName() === NamesOfBlocks.VIDEO;

			const withAlign = hasVideoParent ? false : ownProps.withAlign;
			return (
				<WrappedComponent
					{ ...ownProps }
					withAlign={ withAlign }
					hasVideoParent={ hasVideoParent }
				/>
			);
		},
		'checkParent'
	),
] )( Component_ );

export default Component;
