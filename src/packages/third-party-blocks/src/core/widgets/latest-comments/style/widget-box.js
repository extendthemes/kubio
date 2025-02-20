import {
	ColorWithPath,
	SeparatorHorizontalLine,
	ToggleGroup,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { WIDGET_BOX_ELEMENT_NAME } from '../../const';
import {
	WidgetBoxBackground,
	WidgetBoxBorderAndShadow,
	WidgetBoxHorizontalAlign,
} from '../../widget-box-style';
import { elementsEnum } from '../settings';
import { useState } from '@wordpress/element';

const elemValues = {
	LINKS: elementsEnum.WIDGET_LINK,
	DATE: elementsEnum.WIDGET_DATE,
	EXCERPT: elementsEnum.WIDGET_EXCERPT,
};
const elemOptions = [
	{ label: __( 'Links', 'kubio' ), value: elemValues.LINKS },
	{ label: __( 'Date', 'kubio' ), value: elemValues.DATE },
	{ label: __( 'Excerpt', 'kubio' ), value: elemValues.EXCERPT },
];
const elems = {
	values: elemValues,
	options: elemOptions,
};

const WidgetBoxPanel = () => {
	const el = {
		type: WithDataPathTypes.STYLE,
	};

	const linkOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_LINK,
	};

	const [ currentElem, setCurrentElem ] = useState( elemValues.LINKS );

	return (
		<PanelBody title={ __( 'Widget Box', 'kubio' ) }>
			<WidgetBoxBackground />
			<SeparatorHorizontalLine />
			<ToggleGroup
				options={ elemOptions }
				value={ currentElem }
				onChange={ setCurrentElem }
			/>
			<TypographyControlPopupWithPath
				path={ 'typography' }
				style={ currentElem }
				type={ WithDataPathTypes.STYLE }
			/>
			{ currentElem !== elemValues.LINKS && (
				<ColorWithPath
					label={ __( 'Text color', 'kubio' ) }
					path={ 'typography.color' }
					style={ currentElem }
					type={ WithDataPathTypes.STYLE }
				/>
			) }
			{ currentElem === elemValues.LINKS && (
				<>
					<ColorWithPath
						label={ __( 'Link color', 'kubio' ) }
						path={ 'typography.color' }
						{ ...linkOptions }
					/>
					<ColorWithPath
						label={ __( 'Link hover color', 'kubio' ) }
						path={ 'typography.color' }
						{ ...linkOptions }
						state="hover"
					/>
				</>
			) }
			<SeparatorHorizontalLine />
			<WidgetBoxBorderAndShadow />
			<WidgetBoxHorizontalAlign
				styledElement={ elementsEnum.WIDGET_ALIGN_HOLDER }
			/>
		</PanelBody>
	);
};

export default WidgetBoxPanel;
