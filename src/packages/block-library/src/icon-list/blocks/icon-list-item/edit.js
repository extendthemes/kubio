import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { useSelect } from '@wordpress/data';
import { Content } from '../../inspector/content';
import { Style } from '../../inspector/style';
import { IconListItem } from './component';
import { Toolbar } from './toolbar';

// the item is selectable, so show the icon list controls in the sidebar ( like the accordion / tab items )
const IconListItemEdit = ( props ) => {
	const { clientId } = props;
	const iconListClientId = useSelect(
		( select ) =>
			select( 'core/block-editor' ).getBlockRootClientId( clientId ),
		[ clientId ]
	);
	const iconListProps = {
		clientId: iconListClientId,
	};

	return (
		<>
			{ iconListClientId && (
				<DataHelperContextFromClientId clientId={ iconListClientId }>
					<Content { ...iconListProps } />
					<Style { ...iconListProps } />
				</DataHelperContextFromClientId>
			) }
			<Toolbar />
			<IconListItem { ...props } />
		</>
	);
};

export default IconListItemEdit;
