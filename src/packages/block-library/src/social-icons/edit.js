import { compose } from '@wordpress/compose';
import { withSelect } from '@wordpress/data';
import { useMemo, useState } from '@wordpress/element';
import { LinkGroup } from './component';
import { SocialIconsContext } from './context';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	const [ currentActiveItem, setCurrentActiveItem ] = useState();

	const context = useMemo(
		() => ( {
			currentActiveItem,
			setCurrentActiveItem,
			socialIconsClientId: props.clientId,
		} ),
		[ currentActiveItem, props.clientId ]
	);

	return (
		<SocialIconsContext.Provider value={ context }>
			<Content />
			<Style />
			<Toolbar />
			<LinkGroup { ...props } />
		</SocialIconsContext.Provider>
	);
}

export default compose(
	withSelect( ( select, ownProps ) => {
		const { clientId } = ownProps;
		const { getBlockOrder } = select( 'core/block-editor' );

		return {
			hasChildBlocks: getBlockOrder( clientId ).length > 0,
		};
	} )
)( BlockEdit );
