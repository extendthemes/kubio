import { useSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import SubSidebarArea from '../../subsidebar-area';
import { __ } from '@wordpress/i18n';
import { useIsAISetupComplete } from '../../../ai/hooks/use-is-ai-setup-complete';
import _ from 'lodash';
import { KubioAI } from '@kubio/icons';
import { Icon } from '@wordpress/icons';
import { AI_IN_PRO } from '@kubio/utils';

const AiSettings = ( { parentAreaIdentifier } ) => {
	const AREA_IDENTIFIER = `${ parentAreaIdentifier }/page-settings`;

	const { isAICapabilityEnabled } = useSelect( ( select ) => {
		const { isAICapabilityEnabled: isAICapEnabled = _.noop } =
			select( STORE_KEY ) || {};
		return {
			isAICapabilityEnabled: isAICapEnabled(),
		};
	}, [] );

	const [ aiSetupModal, , , openModal ] = useIsAISetupComplete();

	if ( ! isAICapabilityEnabled ) {
		return <></>;
	}
	return (
		<>
			<SubSidebarArea
				title={
					<span className="kubio-sidebar-panel-with-icon__title">
						<Icon icon={ KubioAI } size={ 18 } />
						<span>{ __( 'AI Settings', 'kubio' ) }</span>
					</span>
				}
				areaIdentifier={ AREA_IDENTIFIER }
				onOpen={ openModal }
				buttonOnly={ true }
				showArrow={ false }
				proOnly={ AI_IN_PRO }
				urlArgs={ {
					source: 'AI',
					content: 'ai-settings',
				} }
			></SubSidebarArea>

			{ aiSetupModal }
		</>
	);
};

export { AiSettings };
