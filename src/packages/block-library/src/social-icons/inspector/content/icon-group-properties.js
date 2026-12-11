import { __ } from '@wordpress/i18n';
import {
	HorizontalTextAlignControlWithPath,
	SortableCollapseGroupWithData,
	KubioPanelBody,
} from '@kubio/controls';
import { withComputedData } from '@kubio/core';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { ElementsEnum } from '../../elements';
import { IconItemProperties } from './icon-item-properties';
import { useSocialIconsContext } from '../../context';
import { startCase } from 'lodash';

// the networks' names as they write them ( brand names, not translated )
const NETWORK_NAMES = {
	facebook: 'Facebook',
	instagram: 'Instagram',
	youtube: 'YouTube',
	twitter: 'Twitter',
	linkedin: 'LinkedIn',
	tiktok: 'TikTok',
	whatsapp: 'WhatsApp',
	pinterest: 'Pinterest',
	vimeo: 'Vimeo',
	wordpress: 'WordPress',
	deviantart: 'DeviantArt',
	stumbleupon: 'StumbleUpon',
};

/**
 * An item's name in the list: the network its icon draws ( `socicon/facebook` → Facebook, `font-awesome/twitter-x` → X ),
 * else the icon's own name.
 *
 * @param {string} iconName the icon ( `set/name` )
 * @return {string} the name
 */
const networkName = ( iconName = '' ) => {
	const words = iconName.split( '/' ).pop().split( '-' ).filter( Boolean );
	if ( words.includes( 'x' ) && words.includes( 'twitter' ) ) {
		return 'X';
	}
	const network = words.find( ( word ) => NETWORK_NAMES[ word ] );
	return network
		? NETWORK_NAMES[ network ]
		: startCase(
				words
					.filter(
						( word ) => ! [ 'square', 'circle' ].includes( word )
					)
					.join( ' ' )
		  );
};

const Panel = ( props ) => {
	const {
		panelLabel,
		addButtonText = __( 'Add Icon', 'kubio' ),
		computed,
	} = props;
	const { currentActiveItem, setCurrentActiveItem } = useSocialIconsContext();
	const { iconGetter } = computed;

	return (
		<>
			<KubioPanelBody
				title={ panelLabel }
				className={ 'social-icons-sortable' }
			>
				<HorizontalTextAlignControlWithPath
					path="textAlign"
					type="style"
					style={ ElementsEnum.OUTER }
				/>

				<SortableCollapseGroupWithData
					activeItems={ [ currentActiveItem ] }
					// opening an icon in the list keeps the Social icons block selected
					selectItem={ false }
					iconGetter={ iconGetter }
					// named by their network ( the icon block has no text )
					titleGetter={ ( item ) =>
						networkName( item.getAttribute( 'icon.name', '' ) )
					}
					addButtonText={ addButtonText }
					allowMultipleExpanded={ false }
					onSelect={ ( item ) => setCurrentActiveItem( item.id ) }
				>
					{ ( item ) => {
						return (
							<DataHelperContextFromClientId
								clientId={ item.clientId }
							>
								<IconItemProperties />
							</DataHelperContextFromClientId>
						);
					} }
				</SortableCollapseGroupWithData>
			</KubioPanelBody>
		</>
	);
};
const useComputed = () => {
	const iconGetter = ( itemDataHelper ) => {
		return itemDataHelper.getAttribute( 'icon.name', '' );
	};

	return {
		iconGetter,
	};
};

const IconGroupProperties = withComputedData( useComputed )( Panel );
export { IconGroupProperties };
export default IconGroupProperties;
