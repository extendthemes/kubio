import {
	registerAttributesKubioFormatType,
	registerTypographyKubioFormatType,
} from './common/register-kubio-format-type';
import fontFamilyFormat from './formats/font-family';
import fontStyleFormat from './formats/font-style';
import fontWeightFormat from './formats/font-weight';
import linkFormat, { linkFormatInlineOnly } from './formats/format-link';
import textColorFormat from './formats/text-color';
import textDecorationStrikethrough from './formats/text-decoration-strikethrough';
import textDecorationUnderlineFormat from './formats/text-decoration-underline';

// we need to register formats in a specific order to avoid keep the order in the toolbar
const orderedFormats = [
	fontFamilyFormat,
	textColorFormat,
	fontWeightFormat,
	fontStyleFormat,
	textDecorationUnderlineFormat,
	textDecorationStrikethrough,
	linkFormat,
	linkFormatInlineOnly,
];

orderedFormats.forEach( ( format ) => {
	switch ( format.name ) {
		case linkFormat.name:
		case linkFormatInlineOnly.name:
			registerAttributesKubioFormatType( format );
			break;
		default:
			registerTypographyKubioFormatType( format );
			break;
	}
} );

export const defaultRichTextFormats = [
	fontFamilyFormat.name,
	textColorFormat.name,
	fontWeightFormat.name,
	fontStyleFormat.name,
	textDecorationUnderlineFormat.name,
	textDecorationStrikethrough.name,
];

export {
	fontFamilyFormat,
	fontStyleFormat,
	fontWeightFormat,
	linkFormat,
	textColorFormat,
	textDecorationStrikethrough,
	textDecorationUnderlineFormat,
	linkFormatInlineOnly,
};
