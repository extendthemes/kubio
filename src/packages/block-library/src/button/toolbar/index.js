import {
	BordersAndRadiusWithPath,
	ColorWithPath,
	SeparatorHorizontalLine,
	GradientColorPickerWithPath,
	LinkRecommendationsControlWithData,
	ToggleGroup,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { AddLink, AddText, GroupAlign, IconControl } from '../../link/toolbar';
import { __ } from '@wordpress/i18n';
import { useMemo, useState } from '@wordpress/element';
import { useInheritedTypographyValue } from '@kubio/global-data';
import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../elements';
import { ButtonSize } from '../inspector/content/button-size/component';
import { link } from '@wordpress/icons';
import NamesOfBlocks from '../../blocks-list';

const pickerValues = {
	NORMAL: 'normal',
	HOVER: 'hover',
};

const pickerOptions = [
	{ value: pickerValues.NORMAL, label: __( 'Normal', 'kubio' ) },
	{ value: pickerValues.HOVER, label: __( 'Hover', 'kubio' ) },
];

const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.LINK,
};

export const LinkStyle = () => {
	const [ state, setState ] = useState( pickerValues.NORMAL );

	const defaultTextColors = {
		normal: useInheritedTypographyValue( 'a', 'color' ),
		hover: useInheritedTypographyValue( 'a', 'states.hover.color' ),
	};

	return (
		<>
			<ButtonSize />
			<ToggleGroup
				options={ pickerOptions }
				value={ state }
				onChange={ ( nextState ) => setState( nextState ) }
			/>

			<GradientColorPickerWithPath
				label={ __( 'Background', 'kubio' ) }
				path={ 'background' }
				state={ state }
				{ ...commonOptions }
			/>

			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				state={ state }
				{ ...commonOptions }
				defaultValue={ defaultTextColors[ state ] }
			/>

			<ColorWithPath
				label={ __( 'Border color', 'kubio' ) }
				path={ [
					'border.top.color',
					'border.bottom.color',
					'border.left.color',
					'border.right.color',
				] }
				state={ state }
				{ ...commonOptions }
			/>
			<SeparatorHorizontalLine />
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...commonOptions }
				withColor={ false }
			/>
		</>
	);
};

const { linkTypeValues } = LinkRecommendationsControlWithData;

const { VIDEO } = NamesOfBlocks;

export const Toolbar = toolbarFactory(
	( { dataHelper, showAddButton = true } ) => {
		const isLinkActive = useMemo( () => {
			const type = dataHelper.getAttribute( 'linkType', '' );

			switch ( type ) {
				case linkTypeValues.NEWSLETTER:
					return !! dataHelper.getAttribute(
						'recommendation.newsletter.id',
						''
					);
				case linkTypeValues.CONTACT_FORM:
					return !! dataHelper.getAttribute(
						'recommendation.contactForm.id',
						''
					);
				case linkTypeValues.FLUENT_BOOKING:
					return !! dataHelper.getAttribute(
						'recommendation.fluentBooking.id',
						''
					);
				case linkTypeValues.PHONE:
					return !! dataHelper.getAttribute(
						'recommendation.bubbleChat.phone.phoneNr',
						''
					);
				case linkTypeValues.WHATSAPP:
					return !! dataHelper.getAttribute(
						'recommendation.bubbleChat.whatsapp.phoneNr',
						''
					);
				case linkTypeValues.LINK:
					return !! (
						dataHelper.getAttribute( 'link', {} )?.value || ''
					).trim();
				default:
					return false;
			}
		}, [ dataHelper ] );

		const parentBlockName = dataHelper.getParentBlockName();

		const canShowAlign = parentBlockName !== VIDEO;
		const canShowLink = parentBlockName !== VIDEO;
		const canShowAdd = showAddButton && parentBlockName !== VIDEO;

		return (
			<>
				<ToolbarRegion name="alignLayout">
					{ canShowAlign && <GroupAlign dataHelper={ dataHelper } /> }
				</ToolbarRegion>
				<ToolbarRegion name="content">
					{ canShowLink && (
						<ToolbarPopover
							// like the other link popovers
							width={ 340 }
							icon={ link }
							label={ __( 'Button Action', 'kubio' ) }
							isActive={ isLinkActive }
						>
							<LinkRecommendationsControlWithData />
						</ToolbarPopover>
					) }
					<IconControl dataHelper={ dataHelper } />
					<AddText dataHelper={ dataHelper } />
				</ToolbarRegion>
				<ToolbarRegion name="items">
					{ canShowAdd && (
						<AddLink
							dataHelper={ dataHelper }
							label={ __( 'Add button', 'kubio' ) }
						/>
					) }
				</ToolbarRegion>
				<ToolbarRegion name="styling">
					<ToolbarStylePopover>
						<LinkStyle />
					</ToolbarStylePopover>
				</ToolbarRegion>
			</>
		);
	}
);
