import { compose } from '@wordpress/compose';
import { withColibriData, withStyledElements } from '@kubio/core';
import Iframe from 'react-iframe';

import { ElementsEnum } from './elements';

const Component = ( props ) => {
	const { StyledElements } = props;

	return (
		<StyledElements.Outer>
			<StyledElements.Wrapper>
				<StyledElements.Iframe tag={ Iframe } />
			</StyledElements.Wrapper>
		</StyledElements.Outer>
	);
};

const mapPropsToElements = ( { computed } = {} ) => {
	const { address, zoom, apiKey } = computed;

	const buildURLQuery = ( obj ) =>
		Object.entries( obj )
			.map( ( pair ) => pair.map( encodeURIComponent ).join( '=' ) )
			.join( '&' );

	const baseUrl = 'https://www.google.com/maps/embed/v1/place';
	const noApiBaseUrl = 'https://maps.google.com/maps';
	let src;
	if ( !! apiKey ) {
		src =
			baseUrl +
			'?' +
			buildURLQuery( {
				key: apiKey,
				q: address,
				zoom: zoom?.value,
			} );
	} else {
		src =
			noApiBaseUrl +
			'?' +
			buildURLQuery( {
				q: address,
				z: zoom?.value,
				output: 'embed',
				iwloc: 'near',
			} );
	}

	return {
		[ ElementsEnum.OUTER ]: {},
		[ ElementsEnum.WRAPPER ]: {},
		[ ElementsEnum.IFRAME ]: {
			src,
			loading: 'lazy',
		},
	};
};

const computed = ( dataHelper ) => {
	let address = dataHelper.getAttribute( 'address' );
	if ( ! address ) {
		address = 'New York';
	}
	const zoom = dataHelper.getAttribute( 'zoom' );
	const apiKey = dataHelper.getAttribute( 'apiKey' );
	return {
		address,
		apiKey,
		zoom,
	};
};

const MapCompose = compose(
	withColibriData( computed ),
	withStyledElements( mapPropsToElements )
);

const Map = MapCompose( Component );

export { Map, Component };
