import { useEffect, useState } from '@wordpress/element';
import { getLoadedImgTagForUrl } from './utils';
import { InputControl } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';

const UrlImageSizesControl = ( { urlImageSizes, setUrlImageSizes } ) => {
	if ( _.isEmpty( urlImageSizes ) ) {
		return <></>;
	}
	const { width, height } = urlImageSizes || {};

	const onChange = ( property, newValue ) => {
		if ( newValue ) {
			newValue = parseInt( newValue );
		}

		const newData = _.cloneDeep( urlImageSizes );
		_.set( newData, property, newValue );
		setUrlImageSizes( newData );
	};
	return (
		<div className="pexels-url-image-size-control">
			<InputControl
				label={ __( 'Width', 'kubio' ) }
				value={ width }
				type="number"
				onChange={ ( newValue ) => onChange( 'width', newValue ) }
			/>
			<InputControl
				label={ __( 'Height', 'kubio' ) }
				value={ height }
				type="number"
				onChange={ ( newValue ) => onChange( 'height', newValue ) }
			/>
		</div>
	);
};

const useUrlImageSizesData = ( { url } ) => {
	const [ urlImageSizes, setUrlImageSizes ] = useState( null );
	useEffect( () => {
		const initData = async () => {
			const sizes = await getImageSizesForUrl( url );
			setUrlImageSizes( sizes );
		};
		initData();
	}, [] );

	return {
		urlImageSizes,
		setUrlImageSizes,
	};
};

const fallbackImageSizes = {
	width: 1000,
	height: 1000,
};

const getImageSizesForUrl = async ( url ) => {
	const img = await getLoadedImgTagForUrl( url );
	if ( ! img ) {
		return fallbackImageSizes;
	}
	const { naturalWidth, naturalHeight } = img;
	return {
		width: naturalWidth,
		height: naturalHeight,
	};
};

export {
	getImageSizesForUrl,
	useUrlImageSizesData,
	UrlImageSizesControl,
	fallbackImageSizes,
};
