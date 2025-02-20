import { addFilter } from '@wordpress/hooks';
import { getNamesOfBlocks } from '@kubio/block-library';
import _ from 'lodash';
const { ICON_LIST } = getNamesOfBlocks();

const matchers = {
	phone: {
		desc: 'phone',
		icons: [ 'phone', 'call' ],
	},

	email: {
		desc: 'mail',
		icons: [ 'mail', 'envelope' ],
	},

	address: {
		desc: 'address',
		icons: [ 'map', 'pin', 'home', 'house' ],
	},
};

const findBlock = ( iconListBlock, type ) => {
	return iconListBlock.innerBlocks.find( ( block ) => {
		if (
			_.get( block, 'attributes.kubioAI.desc', '' )
				.toLowerCase()
				.includes( matchers[ type ].desc )
		) {
			return true;
		}

		const icon = _.get( block, 'attributes.icon', '' ).toLowerCase();

		for ( const match of matchers[ type ].icons ) {
			if ( icon.includes( match ) ) {
				return true;
			}
		}

		return false;
	} );
};

const getUpdatedIconListWithAi = ( { block, siteContext } ) => {
	const wizardContactInfo = _.get( siteContext, 'contact' );
	const aiAddress = _.get(
		wizardContactInfo,
		'address',
		'123, Main Street, City, Country'
	);
	if ( aiAddress ) {
		const addressBlock = findBlock( block, 'address' );
		if ( addressBlock ) {
			_.set( addressBlock, 'attributes.text', aiAddress );
		}
	}

	const aiPhone = _.get( wizardContactInfo, 'phone', '+1 234 567 890' );
	if ( aiPhone ) {
		const phoneBlock = findBlock( block, 'phone' );
		if ( phoneBlock ) {
			_.set( phoneBlock, 'attributes.text', aiPhone );
		}
	}

	const aiEmail = _.get( wizardContactInfo, 'email', 'email@example.com' );
	if ( aiEmail ) {
		const emailBlock = findBlock( block, 'email' );
		if ( emailBlock ) {
			_.set( emailBlock, 'attributes.text', aiEmail );
		}
	}
	return block;
};

addFilter(
	'kubio.ai.generateSectionBlocks.afterBlockGenerated',
	'iconsList',
	( block, siteContext, pageContext, rootBlocks ) => {
		if ( block.name !== ICON_LIST ) {
			return block;
		}

		return getUpdatedIconListWithAi( {
			block,
			siteContext,
		} );
	}
);
addFilter(
	'kubio.navigation.topBarBlockBeforeInsert',
	'iconsList',
	( block, siteContext ) => {
		if ( block.name !== ICON_LIST ) {
			return block;
		}

		return getUpdatedIconListWithAi( { block, siteContext } );
	}
);
