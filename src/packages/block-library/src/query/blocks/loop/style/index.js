import {
	BoxUnitValueControlWithPath,
	ColorWithPath,
	HorizontalTextAlignControlWithPath,
	KubioPanelBody,
	SeparatorHorizontalLine,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { useKubioBlockContext, WithDataPathTypes } from '@kubio/core';
import {
	useInheritedTextAlign,
	useInheritedTypographyValue,
} from '@kubio/global-data';
import { BaseControl, Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { StylesEnum } from '../elements';

const NotFoundTextStyle = ( { isPreviewed, toggleIsPreviewed } ) => {
	const { dataHelper } = useKubioBlockContext();
	const defaultTextAlign = useInheritedTextAlign();

	return (
		// translators: panel title: the style of the text shown when no posts are found
		<KubioPanelBody title={ __( 'Not found text style', 'kubio' ) }>
			<BaseControl>
				<Button
					onClick={ () => toggleIsPreviewed( ! isPreviewed ) }
					isPrimary
					isPressed={ isPreviewed }
					className={ 'kubio-button-100 mobile-menu-button' }
				>
					{ isPreviewed
						? __( 'Show posts list', 'kubio' )
						: __( 'Show not found text', 'kubio' ) }
				</Button>
			</BaseControl>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				type={ WithDataPathTypes.STYLE }
				style={ StylesEnum.NO_FOUND }
				defaultValue={ useInheritedTypographyValue( 'h2', 'color' ) }
			/>
			<TypographyControlPopupWithPath
				path={ 'typography' }
				type={ WithDataPathTypes.STYLE }
				style={ StylesEnum.NO_FOUND }
				nodeType={ dataHelper.getProp( 'isLead' ) ? 'lead' : 'h2' }
			/>
			<HorizontalTextAlignControlWithPath
				label={ __( 'Text align', 'kubio' ) }
				path="textAlign"
				defaultValue={ defaultTextAlign }
				useContentAlignIcons={ false }
				skipJustify
				type={ WithDataPathTypes.STYLE }
				style={ StylesEnum.NO_FOUND }
			/>
			<SeparatorHorizontalLine />
			<BoxUnitValueControlWithPath
				label={ __( 'Margin', 'kubio' ) }
				path={ 'margin' }
				style={ StylesEnum.NO_FOUND }
				capMin={ false }
				min={ -Infinity }
			/>
		</KubioPanelBody>
	);
};

export { NotFoundTextStyle };
