import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { useEffect } from '@wordpress/element';
import { Content } from '../../inspector/content';
import { useSocialIconsContext } from './../../context';
import { Link } from './component';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	const context = useSocialIconsContext();
	const { socialIconsClientId, setCurrentActiveItem } = context;
	const socialIconsProps = {
		clientId: socialIconsClientId,
	};

	useEffect( () => {
		if ( props.isSelected ) {
			setCurrentActiveItem( props.clientId );
		}
	}, [ props.clientId, props.isSelected, setCurrentActiveItem ] );

	return (
		<>
			<Toolbar />
			{ props.isSelected && (
				<DataHelperContextFromClientId clientId={ socialIconsClientId }>
					<Content { ...socialIconsProps } />
				</DataHelperContextFromClientId>
			) }
			<Style />
			<Link { ...props } />
		</>
	);
}

export default BlockEdit;
