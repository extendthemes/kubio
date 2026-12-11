import {
	getBlockAncestor,
	useDataHelperDefaultOptionsContext,
} from '@kubio/core';
import { getBlockType } from '@wordpress/blocks';
import { useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { Icon, pin } from '@wordpress/icons';
import { KubioPanelBody } from '../components/kubio-panel-body';

/**
 * The state the controls edit now, when it is not the normal one ( the navigation in its sticky state: the canvas
 * marks it with a pin too, the sticky indicator ).
 *
 * @return {string} The state ( e.g. "sticky" ), empty for the normal one
 */
const useEditedAncestor = () => {
	const { defaultOptions } = useDataHelperDefaultOptionsContext();
	return defaultOptions?.ancestor || '';
};

// the names of the states, as the notice says them
const ANCESTOR_LABELS = {
	sticky: __( 'sticky', 'kubio' ),
};

/**
 * Which block's state the style goes to, e.g. "Applies to the Navigation sticky state": the block that has
 * the state ( the outermost of the selected block and its parents ), so a logo in the sticky navigation names the
 * navigation, its style applies while the navigation is sticky.
 *
 * @param {Object} props
 * @param {string} props.ancestor The state ( e.g. "sticky" )
 */
const AncestorNoticeMessage = ( { ancestor } ) => {
	const blockTitle = useSelect(
		( select ) => {
			const { getSelectedBlockClientId, getBlockName, getBlockParents } =
				select( 'core/block-editor' );
			const clientId = getSelectedBlockClientId();
			if ( ! clientId ) {
				return '';
			}
			const owner = [ ...getBlockParents( clientId ), clientId ].find(
				( id ) => getBlockAncestor( getBlockName( id ) ) === ancestor
			);
			return owner
				? getBlockType( getBlockName( owner ) )?.title || ''
				: '';
		},
		[ ancestor ]
	);

	return (
		<span className="kubio-ancestor-notice__message">
			<Icon icon={ pin } size={ 16 } />
			<span>
				{ sprintf(
					// translators: %1$s: the block, e.g. "Navigation"; %2$s: its state, e.g. "sticky"
					__( 'Applies to the %1$s %2$s state', 'kubio' ),
					blockTitle,
					ANCESTOR_LABELS[ ancestor ] || ancestor
				) }
			</span>
		</span>
	);
};

// the inspector: a card above the panels
const AncestorNotice = () => {
	const ancestor = useEditedAncestor();
	return (
		<>
			{ ancestor && (
				<KubioPanelBody title={ '' }>
					<AncestorNoticeMessage ancestor={ ancestor } />
				</KubioPanelBody>
			) }
		</>
	);
};

// the toolbar popovers: a strip at the top of the popover
const ToolbarAncestorNotice = () => {
	const ancestor = useEditedAncestor();
	if ( ! ancestor ) {
		return null;
	}
	return (
		<div className="kubio-toolbar-ancestor-notice">
			<AncestorNoticeMessage ancestor={ ancestor } />
		</div>
	);
};

export { AncestorNotice, ToolbarAncestorNotice };
