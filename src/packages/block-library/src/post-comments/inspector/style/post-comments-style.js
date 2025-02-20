import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	ColorWithPath,
	TypographyControlPopupWithPath,
	RangeWithUnitWithPath,
	SeparatorHorizontalLine,
	HorizontalTextAlignControlWithPath,
	RangeWithUnitControl,
	RangeWithPath,
	GradientColorPickerWithPath,
	BoxUnitValueControlWithPath,
	VerticalAlignControlWithPath,
	BordersAndRadiusWithPath,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { UNSET_VALUE } from '@kubio/constants';

const Panel = ( { computed } ) => {
	const { border } = computed;
	const borderOptions = {
		min: 0,
		max: 100,
		step: 1,
		units: [ '%' ],
	};
	return (
		<>
			<PanelBody title={ __( 'Comments', 'kubio' ) }>
				<ColorWithPath
					label={ __( 'Comments number', 'kubio' ) }
					path={ 'typography.color' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.NUMBER }
				/>
				<TypographyControlPopupWithPath
					label={ __( 'Comments number typography', 'kubio' ) }
					path={ 'typography' }
					style={ ElementsEnum.NUMBER }
				/>
				<RangeWithUnitWithPath
					label={ __( 'Comments reply offset', 'kubio' ) }
					max={ 100 }
					path={ 'margin.left' }
					style={ ElementsEnum.REPLIES }
					type={ WithDataPathTypes.STYLE }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Comment background', 'kubio' ) }
				initialOpen={ false }
			>
				<GradientColorPickerWithPath
					label={ __( 'Odd Comment background', 'kubio' ) }
					path={ 'background' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.ODD }
				/>
				<GradientColorPickerWithPath
					label={ __( 'Even Comment background', 'kubio' ) }
					path={ 'background' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.EVEN }
				/>
			</PanelBody>

			<PanelBody title={ __( 'Author', 'kubio' ) } initialOpen={ false }>
				<ColorWithPath
					label={ __( 'Author name', 'kubio' ) }
					path={ 'typography.color' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.AUTHOR_NAME }
				/>
				<ColorWithPath
					label={ __( 'Author link', 'kubio' ) }
					path={ 'typography.color' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.AUTHOR_LINK }
				/>
				<ColorWithPath
					label={ __( 'Author link hover', 'kubio' ) }
					path={ 'typography.color' }
					state={ 'hover' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.AUTHOR_LINK }
				/>

				<TypographyControlPopupWithPath
					label={ __( 'Author typography', 'kubio' ) }
					path={ 'typography' }
					style={ [
						ElementsEnum.AUTHOR_NAME,
						ElementsEnum.AUTHOR_LINK,
					] }
				/>

				<SeparatorHorizontalLine />
				<RangeWithPath
					label={ __( 'Avatar size', 'kubio' ) }
					max={ 200 }
					path={ 'avatarSize' }
					type={ WithDataPathTypes.ATTRIBUTE }
				/>
				<RangeWithUnitControl
					label={ __( 'Avatar rounded corners', 'kubio' ) }
					{ ...borderOptions }
					{ ...border }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Metadata', 'kubio' ) }
				initialOpen={ false }
			>
				<ColorWithPath
					label={ __( 'Comment date', 'kubio' ) }
					path={ 'typography.color' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.DATE }
				/>
				<ColorWithPath
					label={ __( 'Comment date hover', 'kubio' ) }
					path={ 'typography.color' }
					state={ 'hover' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.DATE }
				/>
				<ColorWithPath
					label={ __( 'Comment edit', 'kubio' ) }
					path={ 'typography.color' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.EDIT }
				/>
				<ColorWithPath
					label={ __( 'Comment edit hover', 'kubio' ) }
					path={ 'typography.color' }
					state={ 'hover' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.EDIT }
				/>

				<TypographyControlPopupWithPath
					label={ __( 'Metadata typography', 'kubio' ) }
					path={ 'typography' }
					style={ [ ElementsEnum.DATE, ElementsEnum.EDIT ] }
				/>

				<SeparatorHorizontalLine />
				<RangeWithPath
					label={ __( 'Avatar size', 'kubio' ) }
					max={ 200 }
					path={ 'avatarSize' }
					type={ WithDataPathTypes.ATTRIBUTE }
				/>
				<RangeWithUnitControl
					label={ __( 'Avatar rounded corners', 'kubio' ) }
					{ ...borderOptions }
					{ ...border }
				/>
			</PanelBody>

			<PanelBody title={ __( 'Content', 'kubio' ) } initialOpen={ false }>
				<GradientColorPickerWithPath
					label={ __( 'Comment content background', 'kubio' ) }
					path={ 'background.color' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.CONTENT }
				/>

				<BoxUnitValueControlWithPath
					label={ __( 'Padding', 'kubio' ) }
					path={ 'padding' }
					capMin={ true }
					min={ 0 }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.CONTENT }
				/>

				<BordersAndRadiusWithPath
					path={ 'border' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.CONTENT }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Closed comments', 'kubio' ) }
				initialOpen={ false }
			>
				<ColorWithPath
					label={ __( 'Color', 'kubio' ) }
					path={ 'typography.color' }
					style={ ElementsEnum.CLOSED_COMMENTS_MESSAGE }
					type={ WithDataPathTypes.STYLE }
				/>
				<TypographyControlPopupWithPath
					path={ 'typography' }
					style={ ElementsEnum.CLOSED_COMMENTS_MESSAGE }
				/>
				<HorizontalTextAlignControlWithPath
					label={ __( 'Horizontal align', 'kubio' ) }
					path="textAlign"
					style={ ElementsEnum.CLOSED_COMMENTS_MESSAGE }
					type={ WithDataPathTypes.STYLE }
				/>
			</PanelBody>
		</>
	);
};

const useComputed = ( dataHelper ) => {
	const border = {
		value: dataHelper.getStyle( 'border.top.radius.left', null, {
			styledComponent: 'commentAvatar',
		} ),
		onChange: ( event ) => {
			const data = {
				top: {
					radius: {
						left: event,
						right: event,
					},
				},
				bottom: {
					radius: {
						left: event,
						right: event,
					},
				},
			};
			dataHelper.setStyle( 'border', data, {
				styledComponent: 'commentAvatar',
			} );
		},
		onReset: () => {
			dataHelper.setStyle( 'border', UNSET_VALUE, {
				styledComponent: 'commentAvatar',
			} );
		},
	};

	return { border };
};

const PanelWithData = withComputedData( useComputed )( Panel );

export default PanelWithData;
