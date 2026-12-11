import _ from 'lodash';

import { LodashBasic } from '../../core/lodash-basic';
import { types } from '../../types';
import { isNotEmptyButCanBeZero, toValueUnitString } from '../../utils';
// the local copy, not `@kubio/utils`: style-manager runs in the styles worker too ( see utils/assets.js )
import { defaultAssetURL } from '../../utils/assets';

const defaultValue = _.merge( [], types.props.background.image.default, [
	{
		source: {
			url: defaultAssetURL( '/background-image-1.jpg' ),
		},
	},
] );
class BackgroundImage {
	constructor( value ) {
		this.value = value;
	}

	getBackgroundImage( source ) {
		switch ( source.type ) {
			case 'image':
				return 'url("' + source.url + '")';
			case 'gradient':
				return source.gradient;
		}
		return '';
	}

	computeCustomSizeStyle( computedStyle = {}, customSize ) {
		const bgSizeX = toValueUnitString( customSize?.x, 'auto' );
		const bgSizeY = toValueUnitString( customSize?.y, 'auto' );
		computedStyle.backgroundSize = `${ bgSizeX } ${ bgSizeY }`;
	}

	toStyle() {
		const computedStyle = {};
		computedStyle.backgroundImage = this.getBackgroundImage(
			this.value.source
		);
		computedStyle.backgroundAttachment = this.value.attachment;
		// a gradient takes size, position and repeat like a picture (a tiled or placed pattern)

		if ( isNotEmptyButCanBeZero( this.value.size ) ) {
			if ( this.value.size === 'custom' ) {
				this.computeCustomSizeStyle(
					computedStyle,
					this.value.sizeCustom
				);
			} else {
				computedStyle.backgroundSize = this.value.size;
			}
		}

		let position = this.value.position;
		// a side's unit next to it ( xUnit / yUnit ), % when there is none; twin of BackgroundImagePosition ( PHP )
		if ( position && ! LodashBasic.isString( position ) ) {
			position = `${ position.x }${ position.xUnit || '%' } ${
				position.y
			}${ position.yUnit || '%' }`;
		}
		computedStyle.backgroundPosition = position;
		computedStyle.backgroundRepeat = this.value.repeat;

		return computedStyle;
	}
}

export { BackgroundImage, defaultValue };
